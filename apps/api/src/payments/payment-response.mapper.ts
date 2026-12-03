import type {
    Payment,
} from '../generated/prisma/client.js';

export class PaymentResponseMapper {
    static toResponse(payment: Payment) {
        return {
            id: payment.id,
            orderId: payment.orderId,
            paymentNumber: payment.paymentNumber,
            method: payment.method,
            status: payment.status,
            amount: payment.amount,
            paidAt: payment.paidAt,
            createdAt: payment.createdAt,
            updatedAt: payment.updatedAt,
        };
    }

    static toAdminResponse(payment: Payment) {
        return {
            ...this.toResponse(payment),
            transactionRef: payment.transactionRef,
            confirmedBy: payment.confirmedBy,
            failedAt: payment.failedAt,
        };
    }
}