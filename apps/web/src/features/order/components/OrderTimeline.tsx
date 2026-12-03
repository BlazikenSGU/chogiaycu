import { CircleDot } from 'lucide-react';

import type {
    OrderHistory,
} from '../types/order.types';

import {
    ORDER_STATUS_LABELS,
    formatOrderDate,
} from '../constants/order.constants';

export default function OrderTimeline({
    histories,
}: {
    histories: OrderHistory[];
}) {
    return (
        <section>
            <h2 className="mb-6 text-lg font-bold">
                Chi tiết trạng thái đơn hàng
            </h2>

            {histories.length === 0 && (
                <p className="text-sm text-neutral-500">
                    Chưa có lịch sử cập nhật chi tiết.
                </p>
            )}

            {histories.map((history, index) => (
                <div
                    key={history.id}
                    className="relative flex gap-4 pb-7"
                >
                    {index < histories.length - 1 && (
                        <div className="absolute bottom-0 left-[10px] top-5 border-l border-dashed border-neutral-300" />
                    )}

                    <CircleDot
                        size={21}
                        className="relative shrink-0 bg-white"
                    />

                    <div className="min-w-0 flex-1">
                        <h3 className="font-semibold">
                            {history.event === 'PAYMENT_CONFIRMED'
                                ? 'Đã xác nhận thanh toán'
                                : history.event === 'EXPIRED'
                                    ? 'Hết hạn thanh toán'
                                    : history.event === 'CREATED'
                                        ? 'Đã tạo đơn hàng'
                                        : ORDER_STATUS_LABELS[history.toStatus]}
                        </h3>

                        <p className="mt-1 text-xs text-neutral-400">
                            {formatOrderDate(history.createdAt)}
                        </p>

                        {history.description && (
                            <p className="mt-2 text-sm text-neutral-500">
                                {history.description}
                            </p>
                        )}
                    </div>
                </div>
            ))}
        </section>
    );
}