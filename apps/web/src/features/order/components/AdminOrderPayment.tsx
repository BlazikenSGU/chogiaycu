import type {
    OrderPayment,
} from '../types/order.types';

import PaymentStatusBadge from './PaymentStatusBadge';

const paymentMethodLabels: Record<string, string> = {
    BANK_TRANSFER: 'Chuyển khoản',
    COD: 'COD',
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
        <div className="inline-flex flex-row items-center">
            <p className="break-words text-xs text-gray-600 sm:text-sm">
                {paymentMethodLabels[payment.method] ??
                    payment.method}
            </p>

            <PaymentStatusBadge
                status={payment.status}
            />
        </div>
    );
}