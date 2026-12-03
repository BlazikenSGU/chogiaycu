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
        <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white p-3">

            {/* Header */}
            <div className="space-y-2">
                <div className="flex items-center gap-2">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-gray-100">
                        <ShoppingBag
                            size={16}
                            className="text-gray-500"
                        />
                    </div>

                    <span className="text-xs font-medium text-gray-500">
                        Đơn hàng
                    </span>
                </div>

                <p className="break-all text-xs font-semibold text-gray-900">
                    {order.orderNumber}
                </p>

                <p className="break-words text-[11px] text-gray-400">
                    {formatOrderDate(order.createdAt)}
                </p>

                <OrderStatusBadge
                    status={order.status}
                />
            </div>

            {/* Customer */}
            <div className="mt-3 space-y-1 border-t border-gray-100 pt-3">
                <p className="text-[11px] text-gray-400">
                    Khách hàng
                </p>

                <p className="break-words text-xs font-medium text-gray-900">
                    {order.recipient.name}
                </p>

                <p className="break-all text-xs text-gray-500">
                    {order.recipient.phone}
                </p>
            </div>

            {/* Payment */}
            <div className="mt-3 space-y-1">
                <p className="text-[11px] text-gray-400">
                    Thanh toán
                </p>

                <AdminOrderPayment
                    payment={order.payment}
                />
            </div>

            {/* Total amount */}
            <div className="mt-3 border-t border-gray-100 pt-3">
                <p className="text-[11px] text-gray-400">
                    Tổng tiền
                </p>

                <p className="mt-1 break-words text-sm font-bold text-gray-900">
                    {formatMoney(order.totalAmount)}
                </p>
            </div>

            {/* Actions */}
            <div className="mt-auto pt-4">
                {actions}
            </div>
        </article>
    );
}