
import {
    PaymentMethod,
    PaymentStatus,
    OrderStatus,
    ReconciliationStatus,
} from '../../generated/prisma/enums.js';

import type {
    Payment,
    PaymentTransaction,
    Order,
} from '../../generated/prisma/client.js';

type PaymentWithOrder = Payment & {
    order: Order;
};

export class ReconciliationPolicy {
    static evaluate(
        transaction: PaymentTransaction,
        payment: PaymentWithOrder,
    ): ReconciliationStatus | null {
        if (
            payment.method !==
            PaymentMethod.BANK_TRANSFER
        ) {
            return ReconciliationStatus.REVIEW_REQUIRED;
        }

        if (
            transaction.bankBin !== payment.bankBin ||
            transaction.accountNumber !== payment.accountNumber
        ) {
            return ReconciliationStatus.REVIEW_REQUIRED;
        }

        if (
            payment.status === PaymentStatus.PAID
        ) {
            return ReconciliationStatus.DUPLICATE;
        }

        if (
            payment.order.status === OrderStatus.CANCELLED ||
            payment.status === PaymentStatus.CANCELLED
        ) {
            return ReconciliationStatus.EXPIRED;
        }

        if (
            payment.status !== PaymentStatus.PENDING ||
            payment.order.status !== OrderStatus.PENDING_PAYMENT
        ) {
            return ReconciliationStatus.REVIEW_REQUIRED;
        }

        if (
            !payment.order.expiresAt ||
            payment.order.expiresAt.getTime() <= Date.now() ||
            transaction.receivedAt.getTime() >
                payment.order.expiresAt.getTime()
        ) {
            return ReconciliationStatus.EXPIRED;
        }

        if (
            transaction.receivedAt.getTime() <
                payment.createdAt.getTime()
        ) {
            return ReconciliationStatus.REVIEW_REQUIRED;
        }

        if (transaction.amount !== payment.amount) {
            return ReconciliationStatus.AMOUNT_MISMATCH;
        }

        // null: đủ điều kiện xác nhận thanh toán
        return null;
    }
}
