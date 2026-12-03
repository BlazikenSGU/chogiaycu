import {
    PAYMENT_STATUS_LABELS,
} from '../constants/order.constants';

import type {
    OrderPayment,
    PaymentStatus,
} from '../types/order.types';

const paymentMethodLabels: Record<string, string> = {
    BANK_TRANSFER: 'Chuyển khoản',
    COD: 'COD',
};

const paymentStatusClasses: Record<PaymentStatus, string> = {
    PENDING: 'bg-orange-50 text-orange-700',
    PAID: 'bg-green-50 text-green-700',
    FAILED: 'bg-red-50 text-red-600',
    CANCELLED: 'bg-gray-100 text-gray-600',
    REFUNDED: 'bg-blue-50 text-blue-700',
};

interface Props {
    payment?: OrderPayment | null;
}

export default function AdminOrderPayment({
    payment,
}: Props) {
    if (!payment) {
        return (
            <span className="text-xs text-gray-400">
                —
            </span>
        );
    }

    return (
        <div className="space-y-1">
            <p className="break-words text-xs text-gray-600 sm:text-sm">
                {paymentMethodLabels[payment.method] ??
                    payment.method}
            </p>

            <span
                className={`inline-flex max-w-full rounded-lg px-2 py-1 text-xs font-medium ${paymentStatusClasses[payment.status]}`}
            >
                {PAYMENT_STATUS_LABELS[payment.status]}
            </span>
        </div>
    );
}