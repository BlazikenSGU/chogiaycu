import {
    useEffect,
} from 'react';

import {
    Link,
    useNavigate,
    useParams,
} from 'react-router-dom';

import {
    useMutation,
    useQueryClient,
} from '@tanstack/react-query';

import {
    ArrowLeft,
    Clock,
    Copy,
    ShieldCheck,
} from 'lucide-react';

import {
    usePayment,
} from '../hooks/usePayment';

import {
    usePaymentCountdown,
} from '../hooks/usePaymentCountdown';

import {
    ordersApi,
} from '../../order/api/orders.api';

import {
    cartKeys,
} from '../../cart/hooks/useCart';

import {
    notify,
} from '../../../lib/notify';

import ErrorState from '../../../components/common/ErrorState';

function CopyRow({
    label,
    value,
}: {
    label: string;
    value: string;
}) {
    async function copy() {
        try {
            await navigator.clipboard.writeText(value);

            notify.success('Đã sao chép');
        } catch {
            notify.error('Không thể sao chép');
        }
    }

    return (
        <div className="flex items-center justify-between gap-3 py-3">
            <span className="shrink-0 text-sm text-neutral-500">
                {label}
            </span>

            <div className="flex min-w-0 items-center gap-2">
                <span className="break-all text-right text-sm font-semibold">
                    {value}
                </span>

                <button
                    type="button"
                    aria-label={`Sao chép ${label}`}
                    onClick={() => void copy()}
                    className="shrink-0 rounded-lg bg-neutral-100 p-2"
                >
                    <Copy size={15} />
                </button>
            </div>
        </div>
    );
}

export default function BankTransferPage() {
    const { orderId = '' } = useParams();

    const navigate = useNavigate();

    const queryClient = useQueryClient();

    const {
        payment,
        paymentQuery,
        instructions,
        instructionsQuery,
    } = usePayment(orderId);

    const countdown = usePaymentCountdown(
        payment?.expiresAt,
        payment?.serverTime,
        paymentQuery.dataUpdatedAt,
    );

    const cancelMutation = useMutation({
        mutationFn: () =>
            ordersApi.cancel(orderId),

        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: cartKeys.all,
            });

            navigate(
                `/payment/${orderId}/expired`,
                { replace: true },
            );
        },

        onError: error => {
            notify.apiError(
                error,
                'Không thể hủy đơn hàng',
            );

            void paymentQuery.refetch();
        },
    });

    const paymentStatus = payment?.status;
    const orderStatus = payment?.orderStatus;
    const method = payment?.method;
    const serverExpired = payment?.isExpired;

    const refetchPayment = paymentQuery.refetch;

    useEffect(() => {
        if (
            paymentStatus === 'PAID' ||
            method === 'COD' &&
            orderStatus !== 'CANCELLED'
        ) {
            navigate(
                `/orders/${orderId}/success`,
                { replace: true },
            );

            return;
        }

        if (
            orderStatus === 'CANCELLED' ||
            paymentStatus === 'CANCELLED' ||
            serverExpired
        ) {
            navigate(
                `/payment/${orderId}/expired`,
                { replace: true },
            );
        }
    }, [
        paymentStatus,
        orderStatus,
        method,
        serverExpired,
        orderId,
        navigate,
    ]);

    useEffect(() => {
        if (
            countdown.isExpired &&
            paymentStatus === 'PENDING'
        ) {
            void refetchPayment();
        }
    }, [
        countdown.isExpired,
        paymentStatus,
        refetchPayment,
    ]);

    if (paymentQuery.isPending) {
        return (
            <div className="mx-auto max-w-lg p-6">
                <div className="h-96 animate-pulse rounded-3xl bg-neutral-100" />
            </div>
        );
    }

    if (paymentQuery.isError || !payment) {
        return (
            <div className="mx-auto max-w-lg p-6">
                <ErrorState
                    message="Không thể tải thông tin thanh toán"
                    onRetry={() =>
                        void paymentQuery.refetch()
                    }
                />
            </div>
        );
    }

    const bank =
        instructions?.instructions.bankTransfer;

    const canShowQr =
        payment.status === 'PENDING' &&
        payment.orderStatus === 'PENDING_PAYMENT' &&
        !payment.isExpired &&
        !countdown.isExpired;

    return (
        <div className="min-h-screen bg-neutral-50 text-neutral-900">
            <header className="border-b border-neutral-100 bg-white">
                <div className="mx-auto flex max-w-3xl items-center justify-between px-5 py-5">
                    <Link
                        to="/cart"
                        aria-label="Quay lại giỏ hàng"
                        className="rounded-full bg-neutral-100 p-3"
                    >
                        <ArrowLeft size={20} />
                    </Link>

                    <h1 className="text-lg font-bold">
                        Chuyển khoản ngân hàng
                    </h1>

                    <ShieldCheck size={23} />
                </div>
            </header>

            <main className="mx-auto max-w-lg px-5 py-8">
                <section className="rounded-3xl border border-neutral-200 bg-white p-6">
                    <div className="text-center">
                        <p className="text-sm text-neutral-500">
                            Số tiền cần thanh toán
                        </p>

                        <h2 className="mt-2 text-3xl font-bold">
                            {payment.amount.toLocaleString('vi-VN')} ₫
                        </h2>

                        <div className="mt-5 flex items-center justify-center gap-2 text-amber-600">
                            <Clock size={21} />

                            <strong className="text-2xl tabular-nums">
                                {countdown.formatted}
                            </strong>
                        </div>

                        <p className="mt-1 text-xs text-neutral-500">
                            Thời gian thanh toán còn lại
                        </p>
                    </div>

                    {canShowQr && bank && (
                        <>
                            <div className="my-6 flex flex-col items-center">
                                <img
                                    src={bank.qrUrl}
                                    alt="Mã VietQR thanh toán đơn hàng"
                                    referrerPolicy="no-referrer"
                                    className="w-full max-w-64 rounded-2xl"
                                />

                                <p className="mt-3 text-center text-sm font-medium">
                                    Quét mã bằng ứng dụng ngân hàng
                                </p>
                            </div>

                            <div className="divide-y divide-neutral-100 border-y border-neutral-100">
                                <CopyRow
                                    label="Ngân hàng"
                                    value={bank.bankName}
                                />

                                <CopyRow
                                    label="Chủ tài khoản"
                                    value={bank.accountName}
                                />

                                <CopyRow
                                    label="Số tài khoản"
                                    value={bank.accountNumber}
                                />

                                <CopyRow
                                    label="Số tiền"
                                    value={String(bank.amount)}
                                />

                                <CopyRow
                                    label="Nội dung"
                                    value={bank.transferContent}
                                />
                            </div>
                        </>
                    )}

                    {canShowQr && instructionsQuery.isPending && (
                        <div className="my-5 h-64 animate-pulse rounded-2xl bg-neutral-100" />
                    )}

                    {canShowQr && instructionsQuery.isError && (
                        <ErrorState
                            message="Không thể tải mã thanh toán"
                            onRetry={() =>
                                void instructionsQuery.refetch()
                            }
                        />
                    )}

                    <div className="my-5 rounded-2xl bg-neutral-100 p-4 text-sm text-neutral-600">
                        {countdown.isExpired
                            ? 'Đã hết thời gian thanh toán. Đang kiểm tra trạng thái đơn hàng.'
                            : 'Hệ thống đang chờ xác nhận giao dịch. Vui lòng chuyển khoản đúng số tiền và nội dung.'}
                    </div>

                    <button
                        type="button"
                        disabled={paymentQuery.isFetching}
                        onClick={() =>
                            void paymentQuery.refetch()
                        }
                        className="w-full rounded-full bg-black py-4 font-semibold text-white disabled:opacity-50"
                    >
                        {paymentQuery.isFetching
                            ? 'Đang kiểm tra...'
                            : 'Kiểm tra thanh toán'}
                    </button>

                    {canShowQr && (
                        <button
                            type="button"
                            disabled={cancelMutation.isPending}
                            onClick={() => {
                                if (
                                    window.confirm(
                                        'Chỉ hủy nếu bạn chưa chuyển khoản. Bạn chắc chắn muốn hủy đơn?',
                                    )
                                ) {
                                    cancelMutation.mutate();
                                }
                            }}
                            className="mt-4 w-full py-2 text-sm text-neutral-500 hover:text-red-600"
                        >
                            Hủy đơn hàng
                        </button>
                    )}
                </section>
            </main>
        </div>
    );
}