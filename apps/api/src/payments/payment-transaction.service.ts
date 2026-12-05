
import {
    Injectable,
    NotFoundException,
    BadRequestException,
    ConflictException,
} from '@nestjs/common';

import {
    Prisma,
    ReconciliationStatus,
} from '../generated/prisma/client.js';

import {
    PrismaService,
} from '../prisma/prisma.service.js';

import {
    PrismaTransactionService,
} from '../prisma/prisma-transaction.service.js';

import {
    CreatePaymentTransactionDto,
} from './dto/create-payment-transaction.dto.js';

import {
    QueryPaymentTransactionDto,
} from './dto/query-payment-transaction.dto.js';

import {
    ResolveTransactionDto,
} from './dto/resolve-transaction.dto.js';

const transactionInclude = {
    payment: {
        include: {
            order: {
                select: {
                    id: true,
                    orderNumber: true,
                    status: true,
                    recipientName: true,
                    expiresAt: true,
                },
            },
        },
    },
} satisfies Prisma.PaymentTransactionInclude;

@Injectable()
export class PaymentTransactionService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly transaction: PrismaTransactionService,
    ) {}

    async create(
        adminId: string,
        dto: CreatePaymentTransactionDto,
    ) {
        const receivedAt = new Date(dto.receivedAt);

        if (
            !Number.isFinite(receivedAt.getTime()) ||
            receivedAt.getTime() > Date.now()
        ) {
            throw new BadRequestException(
                'Thời gian nhận tiền không hợp lệ',
            );
        }

        return this.transaction.run(async tx => {
            if (dto.paymentId) {
                const payment =
                    await tx.payment.findUnique({
                        where: {
                            id: dto.paymentId,
                        },
                    });

                if (!payment) {
                    throw new NotFoundException(
                        'Không tìm thấy thanh toán',
                    );
                }
            }

            return tx.paymentTransaction.create({
                data: {
                    paymentId: dto.paymentId,
                    source: 'MANUAL',

                    transactionRef:
                        dto.transactionRef.trim(),

                    bankBin: dto.bankBin,
                    accountNumber: dto.accountNumber,
                    amount: dto.amount,
                    receivedAt,
                    description: dto.description,

                    recordedBy: adminId,

                    status: dto.paymentId
                        ? ReconciliationStatus.REVIEW_REQUIRED
                        : ReconciliationStatus.UNMATCHED,
                },

                include: transactionInclude,
            });
        });
    }

    async findAll(
        query: QueryPaymentTransactionDto,
    ) {
        const search = query.search?.trim();

        const where: Prisma.PaymentTransactionWhereInput = {
            ...(query.status && {
                status: query.status,
            }),

            ...(search && {
                OR: [
                    {
                        transactionRef: {
                            contains: search,
                            mode: 'insensitive',
                        },
                    },
                    {
                        description: {
                            contains: search,
                            mode: 'insensitive',
                        },
                    },
                    {
                        payment: {
                            paymentNumber: {
                                contains: search,
                                mode: 'insensitive',
                            },
                        },
                    },
                ],
            }),
        };

        const [items, total] =
            await this.prisma.$transaction([
                this.prisma.paymentTransaction.findMany({
                    where,

                    include: transactionInclude,

                    orderBy: [
                        { receivedAt: 'desc' },
                        { id: 'desc' },
                    ],

                    skip: (query.page - 1) * query.limit,
                    take: query.limit,
                }),

                this.prisma.paymentTransaction.count({
                    where,
                }),
            ], {
                isolationLevel:
                    Prisma.TransactionIsolationLevel.RepeatableRead,
            });

        return {
            items,

            meta: {
                page: query.page,
                limit: query.limit,
                total,
                totalPages: Math.ceil(total / query.limit),
            },
        };
    }

    async findById(id: string) {
        const item =
            await this.prisma.paymentTransaction.findUnique({
                where: { id },
                include: transactionInclude,
            });

        if (!item) {
            throw new NotFoundException(
                'Không tìm thấy giao dịch',
            );
        }

        return item;
    }

    async getSummary() {
        const groups =
            await this.prisma.paymentTransaction.groupBy({
                by: ['status'],

                _count: {
                    _all: true,
                },

                _sum: {
                    amount: true,
                },
            });

        return {
            total: groups.reduce(
                (sum, group) => sum + group._count._all,
                0,
            ),

            totalReceived: groups.reduce(
                (sum, group) => sum + (group._sum.amount ?? 0),
                0,
            ),

            groups: groups.map(group => ({
                status: group.status,
                count: group._count._all,
                amount: group._sum.amount ?? 0,
            })),
        };
    }

    async resolve(
        adminId: string,
        id: string,
        dto: ResolveTransactionDto,
    ) {
        return this.transaction.run(async tx => {
            const result =
                await tx.paymentTransaction.updateMany({
                    where: {
                        id,

                        status: {
                            in: [
                                ReconciliationStatus.AMOUNT_MISMATCH,
                                ReconciliationStatus.EXPIRED,
                                ReconciliationStatus.DUPLICATE,
                                ReconciliationStatus.REVIEW_REQUIRED,
                                ReconciliationStatus.UNMATCHED,
                            ],
                        },
                    },

                    data: {
                        status: ReconciliationStatus.RESOLVED,

                        resolutionNote: dto.note.trim(),

                        reconciledBy: adminId,
                        reconciledAt: new Date(),
                    },
                });

            if (result.count !== 1) {
                throw new ConflictException(
                    'Không thể đóng giao dịch này',
                );
            }

            return tx.paymentTransaction.findUniqueOrThrow({
                where: { id },
                include: transactionInclude,
            });
        });
    }
}
