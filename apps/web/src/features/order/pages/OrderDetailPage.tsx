import {
    Link,
    useParams,
} from 'react-router-dom';

import {
    ArrowLeft,
    Receipt,
    MapPin,
} from 'lucide-react';

import {
    useOrder,
    useCancelOrder,
} from '../hooks/useOrders';

import {
    formatMoney,
    canCancelOrder,
    PAYMENT_STATUS_LABELS,
} from '../constants/order.constants';

import OrderStatusBadge from '../components/OrderStatusBadge';

export default function OrderDetailPage() {
    const { orderId = '' } = useParams();

    const query = useOrder(orderId);

    const cancel = useCancelOrder();

    if (query.isPending) {
        return <div className="p-8">Đang tải...</div>;
    }

    if (query.isError || !query.data) {
        return (
            <div className="p-8">
                Không tìm thấy đơn hàng
            </div>
        );
    }

    const order = query.data;

    return (
        <main className="mx-auto min-h-screen max-w-4xl space-y-6 px-5 py-8">
            <header className="flex items-center gap-4">
                <Link to="/orders">
                    <ArrowLeft />
                </Link>

                <h1 className="text-xl font-bold">
                    Chi tiết đơn hàng
                </h1>
            </header>

            <section className="rounded-3xl border p-5">
                <p className="mb-3 break-all font-semibold">
                    {order.orderNumber}
                </p>

                <OrderStatusBadge
                    status={order.status}
                />
            </section>

            <section className="rounded-3xl border p-5">
                <h2 className="mb-4 flex items-center gap-2 font-bold">
                    <MapPin size={20} />
                    Địa chỉ giao hàng
                </h2>

                <p>{order.recipient.name}</p>
                <p>{order.recipient.phone}</p>

                <p className="mt-2 text-sm text-neutral-500">
                    {[
                        order.recipient.addressLine,
                        order.recipient.ward,
                        order.recipient.province,
                    ].join(', ')}
                </p>

                <p className="mt-4 text-sm">
                    Vận chuyển: {order.shipping.name}
                </p>
            </section>

            <section className="space-y-5 rounded-3xl border p-5">
                <h2 className="font-bold">
                    Sản phẩm
                </h2>

                {order.items.map(item => (
                    <div
                        key={item.id}
                        className="flex gap-4"
                    >
                        {item.productImageUrl && (
                            <img
                                src={item.productImageUrl}
                                alt={item.productName}
                                className="h-20 w-20 rounded-xl object-contain"
                            />
                        )}

                        <div className="flex-1">
                            <p className="font-semibold">
                                {item.productName}
                            </p>

                            <p className="text-sm text-neutral-500">
                                Size {item.size} · SL {item.quantity}
                            </p>

                            <p className="mt-2 font-bold">
                                {formatMoney(item.subtotal)}
                            </p>
                        </div>
                    </div>
                ))}
            </section>

            <section className="space-y-4 rounded-3xl border p-5">
                <h2 className="font-bold">
                    Chi tiết thanh toán
                </h2>

                {[
                    ['Tạm tính', order.subtotal],
                    ['Vận chuyển', order.shippingFee],
                    ['Giảm giá', -order.discountAmount],
                    ['Tổng thanh toán', order.totalAmount],
                ].map(([label, amount]) => (
                    <div
                        key={label}
                        className="flex justify-between gap-3"
                    >
                        <span>{label}</span>

                        <strong>
                            {formatMoney(Number(amount))}
                        </strong>
                    </div>
                ))}

                {order.payment && (
                    <div className="border-t pt-4 text-sm">
                        <p>
                            Phương thức: {order.payment.method}
                        </p>

                        <p className="mt-2">
                            {PAYMENT_STATUS_LABELS[order.payment.status]}
                        </p>
                    </div>
                )}
            </section>

            {order.invoice && (
                <Link
                    to={`/orders/${order.id}/invoice`}
                    className="flex items-center justify-center gap-3 rounded-full border border-black py-4 font-semibold"
                >
                    <Receipt size={20} />
                    Xem hóa đơn
                </Link>
            )}

            <Link
                to={`/orders/${order.id}/track`}
                className="block rounded-full bg-black py-4 text-center font-semibold text-white"
            >
                Theo dõi đơn hàng
            </Link>

            {order.status === 'PENDING_PAYMENT' && (
                <Link
                    to={`/payment/${order.id}`}
                    className="block rounded-full border py-4 text-center"
                >
                    Kiểm tra thanh toán
                </Link>
            )}

            {canCancelOrder(order) && (
                <button
                    disabled={cancel.isPending}
                    onClick={() => {
                        if (
                            window.confirm(
                                'Bạn chắc chắn muốn hủy đơn hàng? Nếu đã chuyển khoản, hãy liên hệ cửa hàng trước khi hủy.',
                            )
                        ) {
                            cancel.mutate(order.id);
                        }
                    }}
                    className="w-full py-3 text-sm text-red-600"
                >
                    {cancel.isPending
                        ? 'Đang hủy...'
                        : 'Hủy đơn hàng'}
                </button>
            )}
        </main>
    );
}