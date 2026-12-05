
import {
    Injectable,
    NotFoundException,
    ConflictException,
} from '@nestjs/common';

import {
    PaymentStatus,
    PaymentMethod,
    ReconciliationStatus,
} from '../generated/prisma/enums.js';

import {
    PrismaTransactionService,
} from '../prisma/prisma-transaction.service.js';

import {
    PaymentsService,
} from './payments.service.js';

import {
    ReconciliationPolicy,
} from './domain/reconciliation.policy.js';

import {
    ReconcilePaymentDto,
} from './dto/reconcile-payment.dto.js';

@Injectable()
export class PaymentReconciliationService {
    constructor(
        private readonly transaction: PrismaTransactionService,
        private readonly payments: PaymentsService,
    ) {}

    async reconcile(
        adminId: string,
        transactionId: string,
        dto: ReconcilePaymentDto,
    ) {
        return this.transaction.run(async tx => {
            const item =
                await tx.paymentTransaction.findUnique({
                    where: {
                        id: transactionId,
                    },
                });

            if (!item) {
                throw new NotFoundException(
                    'Không tìm thấy giao dịch ngân hàng',
                );
            }

            // Idempotency
            if (
                item.status === ReconciliationStatus.MATCHED
            ) {
                if (item.paymentId !== dto.paymentId) {
                    throw new ConflictException(
                        'Giao dịch đã được đối soát với thanh toán khác',
                    );
                }

                return {
                    matched: true,
                    transaction: item,
                };
            }

            if (
                item.status === ReconciliationStatus.RESOLVED
            ) {
                throw new ConflictException(
                    'Giao dịch đã được đóng xử lý',
                );
            }

            const payment =
                await tx.payment.findUnique({
                    where: {
                        id: dto.paymentId,
                    },

                    include: {
                        order: true,
                    },
                });

            if (!payment) {
                throw new NotFoundException(
                    'Không tìm thấy thanh toán',
                );
            }

            // Kiểm tra mã giao dịch đã được sử dụng
            // trong hệ thống thanh toán hiện tại.
            const existingPayment =
                await tx.payment.findUnique({
                    where: {
                        transactionRef: item.transactionRef,
                    },
                });

            // Hỗ trợ đối soát lại giao dịch lịch sử.
            if (
                existingPayment?.id === payment.id &&
                payment.method === PaymentMethod.BANK_TRANSFER &&
                payment.status === PaymentStatus.PAID &&
                payment.amount === item.amount &&
                payment.bankBin === item.bankBin &&
                payment.accountNumber === item.accountNumber
            ) {
                const previousMatch =
                    await tx.paymentTransaction.findFirst({
                        where: {
                            paymentId: payment.id,
                            status: ReconciliationStatus.MATCHED,
                            id: {
                                not: item.id,
                            },
                        },
                    });

                if (!previousMatch) {
                    const updated =
                        await tx.paymentTransaction.update({
                            where: { id: item.id },

                            data: {
                                paymentId: payment.id,
                                status: ReconciliationStatus.MATCHED,
                                reconciledBy: adminId,
                                reconciledAt: new Date(),
                            },
                        });

                    return {
                        matched: true,
                        transaction: updated,
                    };
                }
            }

            const issue = existingPayment
                ? ReconciliationStatus.DUPLICATE
                : ReconciliationPolicy.evaluate(
                    item,
                    payment,
                );

            // Giao dịch bất thường vẫn được lưu.
            if (issue) {
                const updated =
                    await tx.paymentTransaction.update({
                        where: {
                            id: item.id,
                        },

                        data: {
                            paymentId: payment.id,
                            status: issue,
                            reconciledBy: adminId,
                            reconciledAt: new Date(),
                        },
                    });

                return {
                    matched: false,
                    transaction: updated,
                };
            }

            // Payment + Order + Invoice
            const result =
                await this.payments.confirmWithinTransaction(
                    tx,
                    adminId,
                    payment.id,
                    {
                        receivedAmount: item.amount,
                        transactionRef: item.transactionRef,
                    },
                );

            // Chỉ MATCHED khi xác nhận thành công.
            const updated =
                await tx.paymentTransaction.update({
                    where: {
                        id: item.id,
                    },

                    data: {
                        paymentId: payment.id,

                        status: ReconciliationStatus.MATCHED,

                        reconciledBy: adminId,
                        reconciledAt: new Date(),
                    },
                });

            return {
                matched: true,
                transaction: updated,
                ...result,
            };
        });
    }
}
