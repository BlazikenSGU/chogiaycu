import {
    Link,
    useParams,
} from 'react-router-dom';

import {
    useQuery,
} from '@tanstack/react-query';

import {
    Clock,
    AlertCircle,
} from 'lucide-react';

import {
    useAuth,
} from '../../auth/hooks/useAuth';

import {
    paymentApi,
} from '../api/payment.api';

export default function PaymentExpiredPage() {
    const { orderId = '' } = useParams();

    const { user } = useAuth();

    const query = useQuery({
        queryKey: [
            'payment-result',
            user?.id,
            orderId,
        ],

        queryFn: () =>
            paymentApi.getDetail(orderId),

        enabled:
            Boolean(user?.id && orderId),

        retry: false,

        refetchInterval: query =>
            query.state.data?.orderStatus === 'PENDING_PAYMENT'
                ? 5_000
                : false,
    });

    const payment = query.data;

    const cancelled =
        payment?.orderStatus === 'CANCELLED';

    return (
        <main className="flex min-h-screen items-center justify-center bg-neutral-50 px-5 py-10">
            <section className="w-full max-w-md rounded-3xl border border-neutral-200 bg-white p-8 text-center">
                <Clock
                    size={72}
                    className="mx-auto text-amber-600"
                />

                <h1 className="mt-5 text-2xl font-bold">
                    {cancelled
                        ? 'Đơn hàng đã bị hủy'
                        : payment?.isExpired
                            ? 'Thanh toán hết hạn'
                            : 'Kiểm tra trạng thái đơn hàng'}
                </h1>

                <p className="mt-3 text-sm text-neutral-500">
                    {cancelled
                        ? 'Đơn hàng đã được hủy.'
                        : payment?.isExpired
                            ? 'Hệ thống đang xử lý đơn hàng hết hạn.'
                            : 'Vui lòng kiểm tra trạng thái thanh toán.'}
                </p>

                <div className="mt-6 flex gap-3 rounded-2xl bg-amber-50 p-4 text-left text-sm text-amber-800">
                    <AlertCircle
                        size={22}
                        className="shrink-0"
                    />

                    <p>
                        Nếu bạn đã chuyển khoản,
                        không thanh toán thêm lần nữa.
                        Hãy liên hệ cửa hàng để được
                        kiểm tra giao dịch.
                    </p>
                </div>

                {payment?.status === 'PAID' ? (
                    <Link
                        to={`/orders/${orderId}/success`}
                        className="mt-6 block rounded-full bg-black py-4 text-white"
                    >
                        Xem kết quả thanh toán
                    </Link>
                ) : !cancelled && !payment?.isExpired ? (
                    <Link
                        to={`/payment/${orderId}`}
                        className="mt-6 block rounded-full bg-black py-4 text-white"
                    >
                        Kiểm tra thanh toán
                    </Link>
                ) : null}

                <Link
                    to="/"
                    className="mt-6 block rounded-full border border-black py-4 font-semibold"
                >
                    Tiếp tục mua sắm
                </Link>

                <Link
                    to="/cart"
                    className="mt-4 block text-sm text-neutral-500"
                >
                    Quay lại giỏ hàng
                </Link>
            </section>
        </main>
    );
}