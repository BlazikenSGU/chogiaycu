import {
    useQuery,
} from '@tanstack/react-query';

import {
    Link,
    useParams,
} from 'react-router-dom';

import {
    CheckCircle2,
    Package,
    Receipt,
} from 'lucide-react';

import {
    useAuth,
} from '../../auth/hooks/useAuth';

import {
    ordersApi,
} from '../../order/api/orders.api';

import ErrorState from '../../../components/common/ErrorState';

export default function OrderSuccessPage() {
    const { orderId = '' } = useParams();

    const { user } = useAuth();

    const query = useQuery({
        queryKey: ['orders', user?.id, orderId],

        queryFn: () =>
            ordersApi.getById(orderId),

        enabled:
            Boolean(user?.id && orderId),

        retry: false,
    });

    if (query.isPending) {
        return (
            <div className="mx-auto max-w-lg p-6">
                <div className="h-80 animate-pulse rounded-3xl bg-neutral-100" />
            </div>
        );
    }

    if (query.isError || !query.data) {
        return (
            <div className="mx-auto max-w-lg p-6">
                <ErrorState
                    message="Không thể tải đơn hàng"
                    onRetry={() => void query.refetch()}
                />
            </div>
        );
    }

    const order = query.data;

    if (order.status === 'CANCELLED') {
        return (
            <div className="p-10 text-center">
                <h1 className="text-xl font-bold">
                    Đơn hàng đã bị hủy
                </h1>

                <Link
                    to="/cart"
                    className="mt-5 inline-block underline"
                >
                    Quay lại giỏ hàng
                </Link>
            </div>
        );
    }

    const paid =
        order.payment?.status === 'PAID';

    const validCod =
        order.payment?.method === 'COD' &&
        order.payment.status === 'PENDING';

    if (!paid && !validCod) {
        return (
            <div className="p-10 text-center">
                <h1 className="text-xl font-bold">
                    Đơn hàng chưa thanh toán thành công
                </h1>

                <Link
                    to={`/payment/${order.id}`}
                    className="mt-5 inline-block rounded-full bg-black px-6 py-3 text-white"
                >
                    Kiểm tra thanh toán
                </Link>
            </div>
        );
    }

    return (
        <main className="flex min-h-screen items-center justify-center bg-neutral-50 px-5 py-10">
            <section className="w-full max-w-lg rounded-3xl border border-neutral-200 bg-white p-8">
                <div className="text-center">
                    <CheckCircle2
                        size={76}
                        className="mx-auto text-green-600"
                    />

                    <h1 className="mt-6 text-2xl font-bold">
                        {paid
                            ? 'Thanh toán thành công'
                            : 'Đặt hàng thành công'}
                    </h1>

                    <p className="mt-3 text-sm text-neutral-500">
                        {paid
                            ? 'Đơn hàng của bạn đã được xác nhận thanh toán.'
                            : 'Bạn sẽ thanh toán khi nhận được hàng.'}
                    </p>
                </div>

                <div className="my-7 space-y-4 rounded-2xl bg-neutral-50 p-5">
                    <div className="flex items-center gap-3">
                        <Package size={21} />

                        <div className="min-w-0">
                            <p className="text-xs text-neutral-500">
                                Mã đơn hàng
                            </p>

                            <p className="break-all font-semibold">
                                {order.orderNumber}
                            </p>
                        </div>
                    </div>

                    <div className="flex justify-between border-t border-neutral-200 pt-4">
                        <span>Tổng đơn hàng</span>

                        <strong>
                            {order.totalAmount.toLocaleString('vi-VN')} ₫
                        </strong>
                    </div>

                    <div className="flex justify-between text-sm">
                        <span>Thanh toán</span>

                        <span className={
                            paid
                                ? 'text-green-600'
                                : 'text-amber-600'
                        }>
                            {paid
                                ? 'Đã thanh toán'
                                : 'Chờ thanh toán COD'}
                        </span>
                    </div>

                    {order.invoice && (
                        <div className="flex items-center gap-3 border-t border-neutral-200 pt-4">
                            <Receipt size={21} />

                            <div className="min-w-0">
                                <p className="text-xs text-neutral-500">
                                    Mã hóa đơn
                                </p>

                                <p className="break-all text-sm font-semibold">
                                    {order.invoice.invoiceNumber}
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                <Link
                    to={`/orders/${order.id}`}
                    className="mt-4 block rounded-full border border-black py-4 text-center font-semibold"
                >
                    Xem chi tiết đơn hàng
                </Link>

                <Link
                    to="/"
                    className="block w-full rounded-full bg-black py-4 text-center font-semibold text-white"
                >
                    Tiếp tục mua sắm
                </Link>

                <Link
                    to="/cart"
                    className="mt-4 block text-center text-sm text-neutral-500"
                >
                    Quay lại giỏ hàng
                </Link>
            </section>
        </main>
    );
}