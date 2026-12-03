import type {
    OrderStatus,
} from '../types/order.types';

import {
    ORDER_STATUS_LABELS,
} from '../constants/order.constants';

export default function OrderStatusBadge({
    status,
}: {
    status: OrderStatus;
}) {
    const colors =
        status === 'COMPLETED'
            ? 'bg-green-50 text-green-700'
            : status === 'CANCELLED'
                ? 'bg-red-50 text-red-700'
                : status === 'PENDING_PAYMENT'
                    ? 'bg-amber-50 text-amber-700'
                    : 'bg-neutral-100 text-neutral-700';

    return (
        <span className={`
            inline-flex rounded-md
            px-2.5 py-1 text-xs font-medium
            ${colors}
        `}>
            {ORDER_STATUS_LABELS[status]}
        </span>
    );
}