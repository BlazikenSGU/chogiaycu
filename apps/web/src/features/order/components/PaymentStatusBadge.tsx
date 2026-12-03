import type {
    PaymentStatus,
} from '../types/order.types';

import {
    PAYMENT_STATUS_LABELS,
    PAYMENT_STATUS_COLORS,
} from '../constants/order.constants';

interface PaymentStatusBadgeProps {
    status: PaymentStatus;
}

export default function PaymentStatusBadge({
    status,
}: PaymentStatusBadgeProps) {
    return (
        <span
            className={`
                inline-flex w-fit max-w-full items-center
                rounded-md px-1 py-1 ml-1
                text-xs font-medium
                ${PAYMENT_STATUS_COLORS[status]}
            `}
        >
            {PAYMENT_STATUS_LABELS[status]}
        </span>
    );
}