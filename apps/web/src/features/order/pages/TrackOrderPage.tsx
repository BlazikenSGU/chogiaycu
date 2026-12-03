import {
    Link,
    useParams,
} from 'react-router-dom';

import {
    ArrowLeft,
    RefreshCw,
} from 'lucide-react';

import {
    useOrder,
} from '../hooks/useOrders';

import {
    formatMoney,
} from '../constants/order.constants';

import OrderStatusStepper from '../components/OrderStatusStepper';
import OrderTimeline from '../components/OrderTimeline';

export default function TrackOrderPage() {
    const { orderId = '' } = useParams();

    const query = useOrder(orderId);

    if (query.isPending) {
        return (
            <div className="mx-auto max-w-xl p-6">
                <div className="h-96 animate-pulse rounded-3xl bg-neutral-100" />
            </div>
        );
    }

    if (query.isError || !query.data) {
        return (
            <div className="p-10 text-center">
                Không thể tải đơn hàng

                <button
                    onClick={() => void query.refetch()}
                    className="ml-3 underline"
                >
                    Thử lại
                </button>
            </div>
        );
    }

    const order = query.data;

    return (
        <main className="mx-auto min-h-screen max-w-2xl px-5 py-6">
            <header className="mb-8 flex items-center gap-4">
                <Link
                    to="/orders"
                    aria-label="Quay lại"
                >
                    <ArrowLeft />
                </Link>

                <h1 className="flex-1 text-xl font-bold">
                    Theo dõi đơn hàng
                </h1>

                <button
                    aria-label="Cập nhật trạng thái"
                    onClick={() => void query.refetch()}
                >
                    <RefreshCw
                        size={20}
                        className={
                            query.isFetching
                                ? 'animate-spin'
                                : ''
                        }
                    />
                </button>
            </header>

            <section className="space-y-4 rounded-3xl border border-neutral-100 p-5">
                {order.items.map(item => (
                    <div
                        key={item.id}
                        className="flex gap-4"
                    >
                        {item.productImageUrl && (
                            <img
                                src={item.productImageUrl}
                                alt={item.productName}
                                className="h-24 w-24 rounded-2xl bg-neutral-100 object-contain"
                            />
                        )}

                        <div>
                            <h3 className="font-semibold">
                                {item.productName}
                            </h3>

                            <p className="mt-1 text-xs text-neutral-500">
                                Size {item.size} · SL: {item.quantity}
                            </p>

                            <p className="mt-3 font-bold">
                                {formatMoney(item.subtotal)}
                            </p>
                        </div>
                    </div>
                ))}
            </section>

            <OrderStatusStepper
                status={order.status}
            />

            <div className="border-t border-neutral-100 py-6">
                <OrderTimeline
                    histories={order.histories}
                />
            </div>

            <Link
                to={`/orders/${order.id}`}
                className="block rounded-full bg-black py-4 text-center font-semibold text-white"
            >
                Xem chi tiết đơn hàng
            </Link>
        </main>
    );
}