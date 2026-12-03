import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';

import type {
    Order,
    OrderItem,
} from '../types/order.types';

import {
    formatMoney,
    formatOrderDate,
} from '../constants/order.constants';

import OrderStatusBadge from './OrderStatusBadge';

interface Props {
    order: Order;
    onReview: (item: OrderItem) => void;
}

export default function OrderCard({
    order,
    onReview,
}: Props) {
    const pendingPayment =
        order.status === 'PENDING_PAYMENT';

    const completed =
        order.status === 'COMPLETED';

    const cancelled =
        order.status === 'CANCELLED';

    return (
        <article className="rounded-3xl border border-neutral-100 bg-white p-4 shadow-sm md:p-6">
            <header className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                    <p className="break-all text-xs font-medium">
                        {order.orderNumber}
                    </p>

                    <p className="mt-1 text-xs text-neutral-400">
                        {formatOrderDate(order.createdAt)}
                    </p>
                </div>

                <OrderStatusBadge status={order.status} />
            </header>

            <div className="divide-y divide-neutral-100">
                {order.items.map(item => (
                    <div
                        key={item.id}
                        className="flex items-center gap-4 py-4"
                    >
                        <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-neutral-100">
                            {item.productImageUrl ? (
                                <img
                                    src={item.productImageUrl}
                                    alt={item.productName}
                                    className="h-full w-full object-contain"
                                />
                            ) : (
                                <Package size={30} />
                            )}
                        </div>

                        <div className="min-w-0 flex-1">
                            <h3 className="font-semibold">
                                {item.productName}
                            </h3>

                            <p className="mt-1 text-xs text-neutral-500">
                                Size {item.size}
                                {' · '}
                                SL: {item.quantity}
                            </p>

                            <p className="mt-2 font-bold">
                                {formatMoney(item.subtotal)}
                            </p>

                            {completed && !item.review && (
                                <button
                                    type="button"
                                    onClick={() => onReview(item)}
                                    className="mt-2 rounded-full bg-black px-4 py-2 text-xs font-medium text-white"
                                >
                                    Đánh giá
                                </button>
                            )}

                            {item.review && (
                                <p className="mt-2 text-xs text-neutral-500">
                                    Đã đánh giá {item.review.rating}/5
                                </p>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            <footer className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-4">
                <div>
                    <p className="text-xs text-neutral-500">
                        Tổng đơn hàng
                    </p>

                    <strong>
                        {formatMoney(order.totalAmount)}
                    </strong>
                </div>

                <Link
                    to={
                        pendingPayment
                            ? `/payment/${order.id}`
                            : completed || cancelled
                                ? `/orders/${order.id}`
                                : `/orders/${order.id}/track`
                    }
                    className="rounded-full bg-black px-5 py-2.5 text-xs font-semibold text-white"
                >
                    {pendingPayment
                        ? 'Kiểm tra thanh toán'
                        : completed || cancelled
                            ? 'Xem chi tiết'
                            : 'Theo dõi đơn'}
                </Link>
            </footer>
        </article>
    );
}