import {
    Injectable,
    ConflictException,
    NotFoundException,
    BadRequestException,
} from '@nestjs/common';

import {
    Prisma,
    OrderStatus,
    PaymentStatus,
    PaymentMethod,
} from '../generated/prisma/client.js';

import {
    PrismaService,
} from '../prisma/prisma.service.js';

import {
    InvoicesService,
} from '../invoices/invoices.service.js';

import {
    PaymentStrategyFactory,
} from './payment-strategy.factory.js';

import {
    PaymentResponseMapper,
} from './payment-response.mapper.js';

import {
    ConfirmPaymentDto,
} from './dto/confirm-payment.dto.js';

import type {
    PaymentContext,
} from './strategies/payment-strategy.interface.js';

import {
    OrderHistoryWriter,
} from '../orders/domain/order-history.writer.js';

import {
    PrismaTransactionService,
} from '../prisma/prisma-transaction.service.js';

const paymentInclude = {
    order: true,
} satisfies Prisma.PaymentInclude;

type PaymentWithOrder =
    Prisma.PaymentGetPayload<{
        include: typeof paymentInclude;
    }>;

@Injectable()
export class PaymentsService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly factory: PaymentStrategyFactory,
        private readonly invoices: InvoicesService,
        private readonly transaction: PrismaTransactionService,
    ) { }

    private createContext(
        payment: PaymentWithOrder,
    ): PaymentContext {
        return {
            orderId: payment.orderId,

            orderNumber:
                payment.order.orderNumber,

            orderStatus:
                payment.order.status,

            paymentNumber:
                payment.paymentNumber,

            paymentStatus:
                payment.status,

            amount:
                payment.amount,

            expiresAt:
                payment.order.expiresAt,

            // Bank transfer snapshot
            bankBin:
                payment.bankBin,

            bankName:
                payment.bankName,

            accountNumber:
                payment.accountNumber,

            accountName:
                payment.accountName,

            qrTemplate:
                payment.qrTemplate,
        };
    }

    async findByOrder(
        userId: string,
        orderId: string,
    ) {
        const payment =
            await this.prisma.payment.findFirst({
                where: {
                    orderId,

                    order: {
                        userId,
                    },
                },

                include: paymentInclude,
            });

        if (!payment) {
            throw new NotFoundException(
                'Không tìm thấy thanh toán',
            );
        }

        return {
            ...PaymentResponseMapper.toResponse(
                payment,
            ),

            orderStatus: payment.order.status,

            expiresAt: payment.order.expiresAt,

            serverTime: new Date(),

            isExpired:
                payment.order.expiresAt !== null &&
                payment.order.expiresAt.getTime()
                <= Date.now(),
        };
    }

    async getInstructions(
        userId: string,
        orderId: string,
    ) {
        const payment =
            await this.prisma.payment.findFirst({
                where: {
                    orderId,

                    order: {
                        userId,
                    },
                },

                include: paymentInclude,
            });

        if (!payment) {
            throw new NotFoundException(
                'Không tìm thấy thanh toán',
            );
        }

        if (
            payment.status !==
            PaymentStatus.PENDING
        ) {
            throw new ConflictException(
                'Thanh toán không còn khả dụng',
            );
        }

        if (
            payment.order.status ===
            OrderStatus.CANCELLED
        ) {
            throw new ConflictException(
                'Đơn hàng đã bị hủy',
            );
        }

        const strategy =
            this.factory.getStrategy(
                payment.method,
            );

        return {
            ...PaymentResponseMapper.toResponse(
                payment,
            ),

            orderNumber:
                payment.order.orderNumber,

            expiresAt:
                payment.order.expiresAt,

            serverTime: new Date(),

            instructions:
                strategy.getInstructions(
                    this.createContext(payment),
                ),
        };
    }

    async confirm(
        adminId: string,
        paymentId: string,
        dto: ConfirmPaymentDto,
    ) {
        return this.transaction.run(
            async tx => {
                const payment =
                    await tx.payment.findUniqueOrThrow({
                        where: { id: paymentId },
                    });

                if (
                    payment.method ===
                    PaymentMethod.BANK_TRANSFER
                ) {
                    throw new ConflictException(
                        'Vui lòng xác nhận qua module đối soát',
                    );
                }

                return this.confirmWithinTransaction(
                    tx,
                    adminId,
                    paymentId,
                    dto,
                );
            },
        );
    }


    async confirmWithinTransaction(
        tx: Prisma.TransactionClient,
        adminId: string,
        paymentId: string,
        dto: ConfirmPaymentDto,
    ) {
        const transactionRef =
            dto.transactionRef?.trim() || null;

        const payment =
            await tx.payment.findUnique({
                where: { id: paymentId },
                include: paymentInclude,
            });

        if (!payment) {
            throw new NotFoundException(
                'Không tìm thấy thanh toán',
            );
        }

        if (dto.receivedAmount !== payment.amount) {
            throw new BadRequestException(
                'Số tiền thực nhận không khớp',
            );
        }

        if (
            payment.method === PaymentMethod.BANK_TRANSFER &&
            !transactionRef
        ) {
            throw new BadRequestException(
                'Vui lòng nhập mã giao dịch ngân hàng',
            );
        }

        // Idempotency
        if (payment.status === PaymentStatus.PAID) {
            if (payment.transactionRef !== transactionRef) {
                throw new ConflictException(
                    'Thanh toán đã được xác nhận bằng giao dịch khác',
                );
            }

            const invoice =
                await this.invoices.issue(
                    tx,
                    payment.orderId,
                );

            return {
                payment:
                    PaymentResponseMapper.toAdminResponse(
                        payment,
                    ),

                orderStatus: payment.order.status,
                invoice,
            };
        }

        const strategy =
            this.factory.getStrategy(payment.method);

        const context =
            this.createContext(payment);

        strategy.validateConfirmation(context);

        const nextStatus =
            strategy.getNextOrderStatus(context);

        const now = new Date();

        // Claim Order trước Payment
        const orderResult =
            await tx.order.updateMany({
                where: {
                    id: payment.orderId,

                    status: payment.order.status,

                    ...(payment.method ===
                        PaymentMethod.BANK_TRANSFER && {
                        expiresAt: {
                            gt: now,
                        },
                    }),
                },

                data: {
                    status: nextStatus,
                    expiresAt: null,
                },
            });

        if (orderResult.count !== 1) {
            throw new ConflictException(
                'Đơn hàng đã thay đổi hoặc hết hạn',
            );
        }

        const paymentResult =
            await tx.payment.updateMany({
                where: {
                    id: payment.id,
                    status: PaymentStatus.PENDING,
                },

                data: {
                    status: PaymentStatus.PAID,
                    transactionRef,
                    confirmedBy: adminId,
                    paidAt: now,
                },
            });

        if (paymentResult.count !== 1) {
            throw new ConflictException(
                'Trạng thái thanh toán đã thay đổi',
            );
        }

        await OrderHistoryWriter.write(tx, {
            orderId: payment.orderId,

            event: 'PAYMENT_CONFIRMED',

            fromStatus: payment.order.status,
            toStatus: nextStatus,

            actorType: 'ADMIN',
            actorId: adminId,

            description:
                payment.method === PaymentMethod.COD
                    ? 'Đã xác nhận thu tiền COD'
                    : 'Đã đối soát thanh toán chuyển khoản',
        });

        const invoice =
            await this.invoices.issue(
                tx,
                payment.orderId,
            );

        const updatedPayment =
            await tx.payment.findUniqueOrThrow({
                where: {
                    id: payment.id,
                },
            });

        return {
            payment:
                PaymentResponseMapper.toAdminResponse(
                    updatedPayment,
                ),

            orderStatus: nextStatus,
            invoice,
        };
    }

}