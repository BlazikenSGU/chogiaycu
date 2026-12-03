import type {
    PaymentMethod,
    CheckoutPricing,
} from '../../checkout/types/checkout.types';

export type OrderStatus =
    | 'PENDING_PAYMENT'
    | 'CONFIRMED'
    | 'PROCESSING'
    | 'SHIPPING'
    | 'DELIVERED'
    | 'COMPLETED'
    | 'CANCELLED';

export type PaymentStatus =
    | 'PENDING'
    | 'PAID'
    | 'FAILED'
    | 'CANCELLED'
    | 'REFUNDED';

export type OrderGroup =
    | 'ONGOING'
    | 'COMPLETED'
    | 'CANCELLED';

export interface OrderHistory {
    id: string;

    event:
    | 'CREATED'
    | 'STATUS_CHANGED'
    | 'PAYMENT_CONFIRMED'
    | 'CANCELLED'
    | 'EXPIRED';

    fromStatus: OrderStatus | null;
    toStatus: OrderStatus;
    description: string | null;
    createdAt: string;
}

export interface OrderReview {
    id: string;
    rating: number;
    comment: string | null;
    isVisible: boolean;
    createdAt: string;
}

export interface OrderQuery {
    page?: number;
    limit?: number;
    search?: string;
    group?: OrderGroup;
    status?: OrderStatus;
}

export interface OrderListResponse {
    items: Order[];

    meta: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}

export interface OrderPayment {
    id: string;
    paymentNumber: string;
    method: PaymentMethod;
    status: PaymentStatus;
    amount: number;
    paidAt: string | null;
}

export interface OrderInvoice {
    id: string;
    invoiceNumber: string;
    totalAmount: number;
    issuedAt: string;
}

export interface OrderItem {
    id: string;
    productId: string | null;
    productName: string;
    productSlug: string;
    productImageUrl: string | null;
    size: string;
    conditionPercent: number | null;
    unitPrice: number;
    quantity: number;
    subtotal: number;
    review: OrderReview | null;
}

export interface Order
    extends CheckoutPricing {

    id: string;
    orderNumber: string;
    status: OrderStatus;

    recipient: {
        name: string;
        phone: string;
        province: string;
        ward: string;
        addressLine: string;
    };

    shipping: {
        id: string;
        name: string;
    };

    promotionCode: string | null;
    customerNote: string | null;

    items: OrderItem[];

    payment: OrderPayment | null;
    invoice: OrderInvoice | null;

    expiresAt: string | null;
    cancelledAt: string | null;
    completedAt: string | null;
    createdAt: string;
    updatedAt: string;
    histories: OrderHistory[];
}