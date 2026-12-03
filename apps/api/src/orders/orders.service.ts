import {
  Injectable,
  ConflictException,
} from '@nestjs/common';

import {
  randomUUID,
  createHash,
} from 'node:crypto';

import {
  Prisma,
  OrderStatus,
  PaymentMethod,
  ProductStatus,
} from '../generated/prisma/client.js';

import {
  PrismaService,
} from '../prisma/prisma.service.js';

import {
  CheckoutService,
} from '../checkout/checkout.service.js';

import {
  CreateOrderDto,
} from './dto/create-order.dto.js';

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly checkout: CheckoutService,
  ) {}

  async createOrder(
    userId: string,
    dto: CreateOrderDto,
  ) {
    const requestHash = createHash('sha256')
      .update(JSON.stringify({
        cartItemIds: [...dto.cartItemIds].sort(),
        addressId: dto.addressId,
        shippingMethodId: dto.shippingMethodId,
        promotionCode: dto.promotionCode
          ?.trim().toUpperCase() ?? null,
        paymentMethod: dto.paymentMethod,
        expectedTotal: dto.expectedTotal,
        customerNote: dto.customerNote ?? null,
      }))
      .digest('hex');

    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        return await this.prisma.$transaction(
          async (tx) => {
            const existing = await tx.order.findUnique({
              where: {
                userId_idempotencyKey: {
                  userId,
                  idempotencyKey: dto.idempotencyKey,
                },
              },
              include: {
                items: true,
                payment: true,
              },
            });

            if (existing) {
              if (existing.requestHash !== requestHash) {
                throw new ConflictException(
                  'Yêu cầu đặt hàng không nhất quán',
                );
              }

              return existing;
            }

            const preview = await this.checkout.preview(
              userId,
              dto,
              tx,
            );

            if (
              preview.totalAmount !== dto.expectedTotal
            ) {
              throw new ConflictException(
                'Giá đơn hàng đã thay đổi',
              );
            }

            for (const item of preview.items) {
              const result = await tx.product.updateMany({
                where: {
                  id: item.productId,
                  status: ProductStatus.ACTIVE,
                  stock: { gte: item.quantity },
                },
                data: {
                  stock: {
                    decrement: item.quantity,
                  },
                },
              });

              if (result.count !== 1) {
                throw new ConflictException(
                  `${item.product.name} đã hết hàng`,
                );
              }
            }

            if (preview.promotion) {
              await tx.promotion.update({
                where: {
                  id: preview.promotion.id,
                },
                data: {
                  usedCount: {
                    increment: 1,
                  },
                },
              });
            }

            const order = await tx.order.create({
              data: {
                userId,
                idempotencyKey: dto.idempotencyKey,
                requestHash,

                orderNumber: `ORD-${randomUUID()}`,

                status:
                  dto.paymentMethod === PaymentMethod.COD
                    ? OrderStatus.CONFIRMED
                    : OrderStatus.PENDING_PAYMENT,

                expiresAt:
                  dto.paymentMethod === PaymentMethod.BANK_TRANSFER
                    ? new Date(Date.now() + 30 * 60_000)
                    : null,

                subtotal: preview.subtotal,
                shippingFee: preview.shippingFee,
                discountAmount: preview.discountAmount,
                totalAmount: preview.totalAmount,

                recipientName:
                  preview.address.recipientName,
                recipientPhone:
                  preview.address.phone,
                province: preview.address.province,
                ward: preview.address.ward,
                addressLine: preview.address.addressLine,

                customerNote: dto.customerNote?.trim() || null,

                shippingMethodId: preview.shipping.id,
                shippingMethodName: preview.shipping.name,

                promotionId: preview.promotion?.id,
                promotionCode: preview.promotion?.code,

                items: {
                  create: preview.items.map((item) => ({
                    productId: item.productId,
                    productName: item.product.name,
                    productSlug: item.product.slug,
                    productImageUrl:
                      item.product.images[0]?.url,
                    size: item.product.size,
                    conditionPercent:
                      item.product.conditionPercent,
                    unitPrice: item.product.price,
                    quantity: item.quantity,
                    subtotal:
                      item.product.price * item.quantity,
                  })),
                },

                payment: {
                  create: {
                    paymentNumber: `PAY-${randomUUID()}`,
                    method: dto.paymentMethod,
                    amount: preview.totalAmount,
                  },
                },
              },

              include: {
                items: true,
                payment: true,
              },
            });

            await tx.cartItem.deleteMany({
              where: {
                id: { in: dto.cartItemIds },
                cart: { userId },
              },
            });

            return order;
          },
          {
            isolationLevel:
              Prisma.TransactionIsolationLevel.Serializable,
          },
        );
      } catch (error) {
        const retryable =
          error instanceof
            Prisma.PrismaClientKnownRequestError &&
          ['P2034', 'P2002'].includes(error.code);

        if (!retryable) throw error;

        if (attempt === 2) {
          throw new ConflictException(
            'Đơn hàng vừa thay đổi, vui lòng thử lại',
          );
        }
      }
    }

    throw new ConflictException();
  }
}