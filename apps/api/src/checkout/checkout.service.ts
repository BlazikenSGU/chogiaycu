import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';

import {
  Prisma,
  ProductStatus,
} from '../generated/prisma/client.js';

import {
  PrismaService,
} from '../prisma/prisma.service.js';

import {
  CheckoutPreviewDto,
} from './dto/checkout-preview.dto.js';

import {
  CheckoutPricingService,
} from './checkout-pricing.service.js';

@Injectable()
export class CheckoutService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly pricing: CheckoutPricingService,
  ) {}

  async preview(
    userId: string,
    dto: CheckoutPreviewDto,
    tx: Prisma.TransactionClient = this.prisma,
  ) {
    const address = await tx.address.findFirst({
      where: {
        id: dto.addressId,
        userId,
      },
    });

    if (!address) {
      throw new NotFoundException(
        'Không tìm thấy địa chỉ giao hàng',
      );
    }

    const shipping = await tx.shippingMethod.findFirst({
      where: {
        id: dto.shippingMethodId,
        isActive: true,
      },
    });

    if (!shipping) {
      throw new BadRequestException(
        'Phương thức vận chuyển không khả dụng',
      );
    }

    const items = await tx.cartItem.findMany({
      where: {
        id: {
          in: dto.cartItemIds,
        },
        cart: {
          userId,
        },
      },
      include: {
        product: {
          include: {
            images: {
              orderBy: {
                sortOrder: 'asc',
              },
            },
          },
        },
      },
    });

    if (
      items.length === 0 ||
      items.length !== dto.cartItemIds.length
    ) {
      throw new BadRequestException(
        'Danh sách sản phẩm không hợp lệ',
      );
    }

    for (const item of items) {
      if (
        item.product.status !== ProductStatus.ACTIVE ||
        item.quantity <= 0 ||
        item.product.stock < item.quantity
      ) {
        throw new BadRequestException(
          `${item.product.name} không còn đủ hàng`,
        );
      }
    }

    const subtotal = items.reduce(
      (sum, item) =>
        sum + item.product.price * item.quantity,
      0,
    );

    const now = new Date();

    const promotion = dto.promotionCode
      ? await tx.promotion.findFirst({
          where: {
            code: dto.promotionCode.trim().toUpperCase(),
            isActive: true,
            startsAt: { lte: now },
            endsAt: { gt: now },
          },
        })
      : null;

    if (dto.promotionCode && !promotion) {
      throw new BadRequestException(
        'Mã giảm giá không hợp lệ hoặc đã hết hạn',
      );
    }

    if (
      promotion &&
      promotion.usageLimit !== null &&
      promotion.usedCount >= promotion.usageLimit
    ) {
      throw new BadRequestException(
        'Mã giảm giá đã hết lượt sử dụng',
      );
    }

    const pricing = this.pricing.calculate(
      subtotal,
      shipping.fee,
      promotion,
    );

    return {
      address,
      shipping,
      promotion,
      items,
      ...pricing,
    };
  }
}