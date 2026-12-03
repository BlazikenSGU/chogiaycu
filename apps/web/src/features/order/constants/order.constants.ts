import type {
    OrderStatus,
    OrderGroup,
    PaymentStatus,
    Order,
} from '../types/order.types';

export const ORDER_STATUS_LABELS:
    Record<OrderStatus, string> = {
    PENDING_PAYMENT: 'Chờ thanh toán',
    CONFIRMED: 'Đã xác nhận',
    PROCESSING: 'Đang chuẩn bị hàng',
    SHIPPING: 'Đang giao hàng',
    DELIVERED: 'Đã giao hàng',
    COMPLETED: 'Hoàn thành',
    CANCELLED: 'Đã hủy',
};

export const PAYMENT_STATUS_LABELS:
    Record<PaymentStatus, string> = {
    PENDING: 'Chưa thanh toán',
    PAID: 'Đã thanh toán',
    FAILED: 'Thanh toán thất bại',
    CANCELLED: 'Đã hủy',
    REFUNDED: 'Đã hoàn tiền',
};

export const ORDER_TABS: {
    value: OrderGroup;
    label: string;
}[] = [
        {
            value: 'ONGOING',
            label: 'Đang xử lý',
        },
        {
            value: 'COMPLETED',
            label: 'Hoàn thành',
        },
        {
            value: 'CANCELLED',
            label: 'Đã hủy',
        },
    ];

export function canCancelOrder(order: Order) {
    return (
        order.payment?.status === 'PENDING' &&
        (
            order.status === 'PENDING_PAYMENT' ||
            order.status === 'CONFIRMED'
        )
    );
}

export function formatMoney(value: number) {
    return `${value.toLocaleString('vi-VN')} ₫`;
}

export function formatOrderDate(value: string) {
    return new Date(value).toLocaleString('vi-VN');
}

export function getNextAdminStatus(
    order: Order,
): OrderStatus | null {
    if (!order.payment) return null;

    if (
        order.payment.method === 'BANK_TRANSFER' &&
        order.payment.status !== 'PAID'
    ) {
        return null;
    }

    switch (order.status) {
        case 'CONFIRMED':
            return 'PROCESSING';

        case 'PROCESSING':
            return 'SHIPPING';

        case 'SHIPPING':
            return 'DELIVERED';

        case 'DELIVERED':
            return order.payment.status === 'PAID'
                ? 'COMPLETED'
                : null;

        default:
            return null;
    }
}

export const ORDER_STATUS_COLORS: Partial<
    Record<OrderStatus, string>
> = {
    PENDING_PAYMENT: 'bg-amber-50 text-amber-700',
    CONFIRMED: 'bg-green-50 text-green-700',
    COMPLETED: 'bg-green-50 text-green-700',
    CANCELLED: 'bg-red-50 text-red-700',
};

export const PAYMENT_STATUS_COLORS: Record<PaymentStatus, string> = {
    PENDING: 'bg-amber-50 text-amber-700',
    PAID: 'bg-green-50 text-green-700',
    FAILED: 'bg-red-50 text-red-700',
    CANCELLED: 'bg-red-50 text-red-700',
    REFUNDED: 'bg-blue-50 text-blue-700',
};