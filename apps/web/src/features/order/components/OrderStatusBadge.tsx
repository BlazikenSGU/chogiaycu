import type {
    OrderStatus,
} from '../types/order.types';

import {
    ORDER_STATUS_LABELS,
    ORDER_STATUS_COLORS,
} from '../constants/order.constants';

interface OrderStatusBadgeProps {
    status: OrderStatus;
}

export default function OrderStatusBadge({
    status,
}: OrderStatusBadgeProps) {
    const colors =
        ORDER_STATUS_COLORS[status]
        ?? 'bg-neutral-100 text-neutral-700';

    return (
        <span
            className={`
                inline-flex w-fit items-center rounded-md
                px-2.5 py-1 text-xs font-medium
                ${colors}
            `}
        >
            {ORDER_STATUS_LABELS[status]}
        </span>
    );
}