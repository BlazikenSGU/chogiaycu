import {
    ORDER_STATUS_LABELS,
} from '../constants/order.constants';

import type {
    OrderStatus,
    OrderPayment,
} from '../types/order.types';

interface Props {
    orderId: string;
    nextStatus?: OrderStatus | null;
    payment?: OrderPayment | null;
    canConfirmPayment: boolean;
    disabled: boolean;
    onUpdateStatus: (
        id: string,
        status: OrderStatus,
    ) => void;
    onConfirmPayment: (
        payment: OrderPayment,
    ) => void;
}

export default function AdminOrderActions({
    orderId,
    nextStatus,
    payment,
    canConfirmPayment,
    disabled,
    onUpdateStatus,
    onConfirmPayment,
}: Props) {
    return (
        <div className="flex flex-col gap-2 lg:flex-row lg:flex-wrap lg:justify-end">
            {nextStatus && (
                <button
                    type="button"
                    disabled={disabled}
                    onClick={() =>
                        onUpdateStatus(
                            orderId,
                            nextStatus,
                        )
                    }
                    className="min-h-10 w-full rounded-lg border border-gray-200 px-2 py-2 text-xs font-medium text-gray-600 transition hover:bg-gray-100 disabled:opacity-50 lg:w-auto"
                >
                    {ORDER_STATUS_LABELS[nextStatus]}
                </button>
            )}

            {canConfirmPayment && payment && (
                <button
                    type="button"
                    disabled={disabled}
                    onClick={() =>
                        onConfirmPayment(payment)
                    }
                    className="min-h-10 w-full rounded-lg border border-green-200 px-2 py-2 text-xs font-medium text-green-700 transition hover:bg-green-50 disabled:opacity-50 lg:w-auto"
                >
                    Xác nhận thanh toán
                </button>
            )}

            {!nextStatus && !canConfirmPayment && (
                <span className="text-center text-xs text-gray-400 lg:text-right">
                    —
                </span>
            )}
        </div>
    );
}