import { useState } from 'react';

import {
    useQuery,
    useMutation,
    useQueryClient,
} from '@tanstack/react-query';

import {
    adminOrdersApi,
} from '../api/admin-orders.api';

import {
    ORDER_STATUS_LABELS,
    formatMoney,
    getNextAdminStatus,
} from '../constants/order.constants';

import type {
    OrderStatus,
    OrderPayment,
} from '../types/order.types';
import ConfirmPaymentModal from '../components/ConfirmPaymentModal';
import OrderStatusBadge from '../components/OrderStatusBadge';

import {
    useAuth,
} from '../../auth/hooks/useAuth';

import { notify } from '../../../lib/notify';
import { useCurrentTime } from '../hooks/useCurrentTime';

export default function AdminOrdersPage() {
    const { user } = useAuth();

    const [page, setPage] = useState(1);

    const [search, setSearch] = useState('');

    const [status, setStatus] =
        useState<OrderStatus | ''>('');

    const [selectedPayment, setSelectedPayment] = useState<OrderPayment | null>(null);

    const queryClient = useQueryClient();

    const query = useQuery({
        queryKey: [
            'admin-orders',
            user?.id,
            page,
            search,
            status,
        ],

        queryFn: () => adminOrdersApi.getAll({
            page,
            limit: 10,
            search: search || undefined,
            status: status || undefined,
        }),

        enabled: Boolean(user?.id),
    });

    const mutation = useMutation({
        mutationFn: ({
            id,
            status,
        }: {
            id: string;
            status: OrderStatus;
        }) =>
            adminOrdersApi.updateStatus(id, status),

        onSuccess: () => {
            notify.success('Đã cập nhật đơn hàng');

            void queryClient.invalidateQueries({
                queryKey: ['admin-orders'],
            });
        },

        onError: error => {
            notify.apiError(
                error,
                'Không thể cập nhật đơn hàng',
            );
        },
    });

    const now = useCurrentTime();

    return (
        <div className="space-y-6 p-6">
            <h1 className="text-2xl font-bold">
                Quản lý đơn hàng
            </h1>

            <div className="flex flex-wrap gap-3">
                <input
                    value={search}
                    maxLength={100}
                    placeholder="Tìm mã đơn, khách hàng..."
                    onChange={event => {
                        setSearch(event.target.value);
                        setPage(1);
                    }}
                    className="rounded-xl border px-4 py-3"
                />

                <select
                    value={status}
                    onChange={event => {
                        setStatus(
                            event.target.value as OrderStatus | '',
                        );

                        setPage(1);
                    }}
                    className="rounded-xl border px-4 py-3"
                >
                    <option value="">
                        Tất cả trạng thái
                    </option>

                    {Object.entries(
                        ORDER_STATUS_LABELS,
                    ).map(([value, label]) => (
                        <option
                            key={value}
                            value={value}
                        >
                            {label}
                        </option>
                    ))}
                </select>
            </div>

            {query.isError && (
                <p>Không thể tải danh sách đơn hàng.</p>
            )}

            <div className="overflow-x-auto rounded-2xl border">
                <table className="w-full text-sm">
                    <thead className="bg-neutral-100">
                        <tr>
                            {[
                                'Mã đơn',
                                'Khách hàng',
                                'Tổng tiền',
                                'Thanh toán',
                                'Trạng thái',
                                'Thao tác',
                            ].map(label => (
                                <th
                                    key={label}
                                    className="p-4 text-left"
                                >
                                    {label}
                                </th>
                            ))}
                        </tr>
                    </thead>

                    <tbody>
                        {query.data?.items.map(order => {
                            const next =
                                getNextAdminStatus(order);

                            return (
                                <tr
                                    key={order.id}
                                    className="border-t"
                                >
                                    <td className="max-w-48 break-all p-4">
                                        {order.orderNumber}
                                    </td>

                                    <td className="p-4">
                                        {order.recipient.name}
                                    </td>

                                    <td className="whitespace-nowrap p-4">
                                        {formatMoney(order.totalAmount)}
                                    </td>

                                    <td className="p-4">
                                        {order.payment?.method}
                                        <br />
                                        {order.payment?.status}
                                    </td>

                                    <td className="p-4">
                                        <OrderStatusBadge
                                            status={order.status}
                                        />
                                    </td>

                                    <td className="p-4">
                                        {next && (
                                            <button
                                                disabled={mutation.isPending}
                                                onClick={() => {
                                                    if (
                                                        window.confirm(
                                                            `Chuyển đơn sang ${ORDER_STATUS_LABELS[next]}?`,
                                                        )
                                                    ) {
                                                        mutation.mutate({
                                                            id: order.id,
                                                            status: next,
                                                        });
                                                    }
                                                }}
                                                className="rounded-lg bg-black px-3 py-2 text-xs text-white"
                                            >
                                                {ORDER_STATUS_LABELS[next]}
                                            </button>
                                        )}

                                        {order.payment?.status === 'PENDING' &&
                                            (
                                                (
                                                    order.payment.method === 'BANK_TRANSFER' &&
                                                    order.status === 'PENDING_PAYMENT' &&
                                                    order.expiresAt &&
                                                    new Date(order.expiresAt).getTime() > now
                                                ) ||
                                                (
                                                    order.payment.method === 'COD' &&
                                                    order.status === 'DELIVERED'
                                                )
                                            ) && (
                                                <button
                                                    onClick={() =>
                                                        setSelectedPayment(order.payment)
                                                    }
                                                    className="rounded-lg border px-3 py-2 text-xs"
                                                >
                                                    Xác nhận thanh toán
                                                </button>
                                            )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            <div className="flex items-center justify-end gap-4">
                <button
                    disabled={page <= 1}
                    onClick={() => setPage(page - 1)}
                >
                    Trước
                </button>

                <span>
                    Trang {page}
                </span>

                <button
                    disabled={
                        page >= (query.data?.meta.totalPages ?? 0)
                    }
                    onClick={() => setPage(page + 1)}
                >
                    Sau
                </button>
            </div>

            {selectedPayment && (
                <ConfirmPaymentModal
                    key={selectedPayment.id}
                    payment={selectedPayment}
                    onClose={() => setSelectedPayment(null)}
                />
            )}
        </div>
    );
}

