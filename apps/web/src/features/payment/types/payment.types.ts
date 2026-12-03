import type {
    OrderPayment,
    OrderStatus,
} from '../../order/types/order.types';

import type {
    PaymentMethod,
} from '../../checkout/types/checkout.types';

export interface PaymentDetail
    extends OrderPayment {

    orderId: string;
    orderStatus: OrderStatus;

    expiresAt: string | null;
    serverTime: string;
    isExpired: boolean;
}

export interface BankTransferInstructions {
    bankBin: string;
    bankName: string;
    accountNumber: string;
    accountName: string;
    amount: number;
    transferContent: string;
    qrUrl: string;
}

export interface PaymentInstructions
    extends OrderPayment {

    orderId: string;
    orderNumber: string;
    expiresAt: string | null;
    serverTime: string;

    instructions: {
        method: PaymentMethod;
        message: string;
        bankTransfer?: BankTransferInstructions;
    };
}