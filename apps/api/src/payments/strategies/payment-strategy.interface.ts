import type {
    OrderStatus,
    PaymentStatus,
    PaymentMethod,
} from '../../generated/prisma/enums.js';

export interface PaymentContext {
    orderId: string;
    orderNumber: string;
    orderStatus: OrderStatus;
    paymentNumber: string;
    paymentStatus: PaymentStatus;
    amount: number;
    expiresAt: Date | null;
    bankBin?: string | null;
    bankName?: string | null;
    accountNumber?: string | null;
    accountName?: string | null;
    qrTemplate?: string | null;
}

export interface PaymentInstructions {
    method: PaymentMethod;
    message: string;

    bankTransfer?: {
        bankBin: string;
        bankName: string;
        accountNumber: string;
        accountName: string;
        amount: number;
        transferContent: string;
        qrUrl: string;
    };
}

export interface PaymentStrategy {
    readonly method: PaymentMethod;

    getInstructions(
        context: PaymentContext,
    ): PaymentInstructions;

    validateConfirmation(
        context: PaymentContext,
    ): void;

    getNextOrderStatus(
        context: PaymentContext,
    ): OrderStatus;
}