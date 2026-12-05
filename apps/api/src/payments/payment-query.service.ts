
import {
    Injectable,
    NotFoundException,
} from '@nestjs/common';

import {
    Prisma,
    PaymentStatus,
} from '../generated/prisma/client.js';

import {
    PrismaService,
} from '../prisma/prisma.service.js';

import {
    QueryPaymentDto,
} from './dto/query-payment.dto.js';

import {
    PaymentResponseMapper,
} from './payment-response.mapper.js';

const paymentInclude = {
    order: {
        select: {
            id: true,
            orderNumber: true,
            status: true,
            recipientName: true,
            recipientPhone: true,
            expiresAt: true,
        },
    },
} satisfies Prisma.PaymentInclude;

type AdminPayment = Prisma.PaymentGetPayload<{
    include: typeof paymentInclude;
}>;

@Injectable()
export class PaymentQueryService {
    constructor(
        private readonly prisma: PrismaService,
    ) {}

    private buildWhere(
        query: QueryPaymentDto,
    ): Prisma.PaymentWhereInput {
        const search = query.search?.trim();

        return {
            ...(query.status && {
                status: query.status,
            }),

            ...(query.method && {
                method: query.method,
            }),

            ...(search && {
                OR: [
                    {
                        paymentNumber: {
                            contains: search,
                            mode: 'insensitive',
                        },
                    },
                    {
                        transactionRef: {
                            contains: search,
                            mode: 'insensitive',
                        },
                    },
                    {
                        order: {
                            orderNumber: {
                                contains: search,
                                mode: 'insensitive',
                            },
                        },
                    },
                    {
                        order: {
                            recipientName: {
                                contains: search,
                                mode: 'insensitive',
                            },
                        },
                    },
                ],
            }),
        };
    }

    private toResponse(payment: AdminPayment) {
        return {
            ...PaymentResponseMapper.toAdminResponse(
                payment,
            ),

            order: payment.order,

            canConfirm:
                payment.status === PaymentStatus.PENDING &&
                (
                    (
                        payment.method === 'BANK_TRANSFER' &&
                        payment.order.status === 'PENDING_PAYMENT' &&
                        payment.order.expiresAt !== null &&
                        payment.order.expiresAt.getTime() > Date.now()
                    ) ||
                    (
                        payment.method === 'COD' &&
                        payment.order.status === 'DELIVERED'
                    )
                ),
        };
    }

    async findAll(query: QueryPaymentDto) {
        const page = query.page;
        const limit = query.limit;

        const where = this.buildWhere(query);

        const [items, total] =
            await this.prisma.$transaction([
                this.prisma.payment.findMany({
                    where,
                    include: paymentInclude,

                    orderBy: [
                        { createdAt: 'desc' },
                        { id: 'desc' },
                    ],

                    skip: (page - 1) * limit,
                    take: limit,
                }),

                this.prisma.payment.count({
                    where,
                }),
            ], {
                isolationLevel:
                    Prisma.TransactionIsolationLevel.RepeatableRead,
            });

        return {
            items: items.map(
                payment => this.toResponse(payment),
            ),

            meta: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    async findById(id: string) {
        const payment =
            await this.prisma.payment.findUnique({
                where: { id },
                include: paymentInclude,
            });

        if (!payment) {
            throw new NotFoundException(
                'Không tìm thấy thanh toán',
            );
        }

        return {
            ...this.toResponse(payment),

            bankName: payment.bankName,
            bankBin: payment.bankBin,
            accountNumber: payment.accountNumber,
            accountName: payment.accountName,
        };
    }

    async getSummary() {
        const groups =
            await this.prisma.payment.groupBy({
                by: ['status'],

                _count: {
                    _all: true,
                },

                _sum: {
                    amount: true,
                },
            });

        const getGroup = (status: PaymentStatus) =>
            groups.find(item => item.status === status);

        return {
            total: groups.reduce(
                (sum, item) => sum + item._count._all,
                0,
            ),

            paid:
                getGroup(PaymentStatus.PAID)?._count._all ?? 0,

            pending:
                getGroup(PaymentStatus.PENDING)?._count._all ?? 0,

            failed:
                getGroup(PaymentStatus.FAILED)?._count._all ?? 0,

            cancelled:
                getGroup(PaymentStatus.CANCELLED)?._count._all ?? 0,

            refunded:
                getGroup(PaymentStatus.REFUNDED)?._count._all ?? 0,

            paidAmount:
                getGroup(PaymentStatus.PAID)?._sum.amount ?? 0,

            pendingAmount:
                getGroup(PaymentStatus.PENDING)?._sum.amount ?? 0,
        };
    }
}
