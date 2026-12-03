import type { ReactNode } from 'react';

import { ShoppingBag } from 'lucide-react';

import {
    formatMoney,
    formatOrderDate,
} from '../constants/order.constants';

import type {
    OrderStatus,
    OrderPayment,
} from '../types/order.types';

import OrderStatusBadge from './OrderStatusBadge';
import AdminOrderPayment from './AdminOrderPayment';
import CollectionCard from '../../../components/layout/CollectionCard';
import CollectionField from '../../../components/layout/CollectionField';

interface Props {
    order: {
        id: string;
        orderNumber: string;
        createdAt: string;
        status: OrderStatus;
        totalAmount: number;

        recipient: {
            name: string;
            phone: string;
        };

        payment?: OrderPayment | null;
    };

    actions: ReactNode;
}

export default function AdminOrderCard({
    order,
    actions,
}: Props) {
    return (
        <CollectionCard actions={actions}>

            <div className="flex size-9 items-center justify-center rounded-lg bg-gray-100">
                <ShoppingBag
                    size={18}
                    className="text-gray-500"
                />
            </div>

            <div className="space-y-1">
                <p className="break-all text-xs font-semibold text-gray-900">
                    {order.orderNumber}
                </p>

                <p className="text-[11px] text-gray-400">
                    {formatOrderDate(order.createdAt)}
                </p>
            </div>

            <OrderStatusBadge status={order.status} />

            <CollectionField label="Khách hàng">
                {order.recipient.name}

                <p className="mt-1 break-all text-xs text-gray-500">
                    {order.recipient.phone}
                </p>
            </CollectionField>

            <CollectionField label="Thanh toán">
                <AdminOrderPayment
                    payment={order.payment}
                />
            </CollectionField>

            <CollectionField label="Tổng tiền">
                <span className="text-sm font-bold text-gray-900">
                    {formatMoney(order.totalAmount)}
                </span>
            </CollectionField>

        </CollectionCard>
    );
}