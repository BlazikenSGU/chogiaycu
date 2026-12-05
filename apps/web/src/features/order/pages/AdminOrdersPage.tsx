import { useEffect, useState } from 'react';

import {
    ShoppingBag,
    Search,
    RefreshCw,
    ChevronLeft,
    ChevronRight,
    RotateCcw,
    X,
    ArrowRight,
} from 'lucide-react';

import {
    useQuery,
    useMutation,
    useQueryClient,
} from '@tanstack/react-query';

import { adminOrdersApi } from '../api/admin-orders.api';

import {
    ORDER_STATUS_LABELS,
    formatMoney,
    formatOrderDate,
    getNextAdminStatus,
} from '../constants/order.constants';

import type {
    OrderStatus,
    OrderPayment,
} from '../types/order.types';

import ConfirmPaymentModal from '../components/ConfirmPaymentModal';
import OrderStatusBadge from '../components/OrderStatusBadge';

import { useAuth } from '../../auth/hooks/useAuth';
import { notify } from '../../../lib/notify';
import { getApiErrorMessage } from '../../../lib/api-error';
import { useCurrentTime } from '../hooks/useCurrentTime';
import ResponsiveCollection from '../../../components/layout/ResponsiveCollection';
import AdminOrderCard from '../components/AdminOrderCard';
import AdminOrderActions from '../components/AdminOrderActions';
import AdminOrderPayment from '../components/AdminOrderPayment';
import ConfirmDialog from '../../../components/common/ConfirmDialog';

interface PendingOrderStatus {
    orderId: string;
    orderNumber: string;
    currentStatus: OrderStatus;
    nextStatus: OrderStatus;
}

export default function AdminOrdersPage() {
    const { user } = useAuth();
    const queryClient = useQueryClient();
    const now = useCurrentTime();
    const [page, setPage] = useState<number>(1);
    const [search, setSearch] = useState<string>('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [status, setStatus] = useState<OrderStatus | ''>('');
    const [selectedPayment, setSelectedPayment] = useState<OrderPayment | null>(null);
    const [pendingStatus, setPendingStatus] = useState<PendingOrderStatus | null>(null);

    // Debounce search
    useEffect(() => {
        const timer = setTimeout(() => {
            setPage(1);
            setDebouncedSearch(search.trim());
        }, 300);

        return () => clearTimeout(timer);
    }, [search]);

    // Load danh sách đơn hàng
    const query = useQuery({
        queryKey: [
            'admin-orders',
            user?.id,
            page,
            debouncedSearch,
            status,
        ],

        queryFn: () =>
            adminOrdersApi.getAll({
                page,
                limit: 10,
                search: debouncedSearch || undefined,
                status: status || undefined,
            }),

        enabled: Boolean(user?.id),
    });

    const orders = query.data?.items ?? [];
    const meta = query.data?.meta;

    const orderViewModels = orders.map(order => {
        const nextStatus =
            getNextAdminStatus(order);

        const payment = order.payment;

        const canConfirmPayment =
            payment?.status === 'PENDING' &&
            (
                (
                    payment.method === 'BANK_TRANSFER' &&
                    order.status === 'PENDING_PAYMENT' &&
                    order.expiresAt !== null &&
                    new Date(order.expiresAt).getTime() > now
                ) ||
                (
                    payment.method === 'COD' &&
                    order.status === 'DELIVERED'
                )
            );

        return {
            order,
            payment,
            nextStatus,
            canConfirmPayment,
        };
    });

    const loading = query.isPending;
    const refreshing = query.isFetching;

    const error = query.isError
        ? getApiErrorMessage(query.error)
        : '';

    useEffect(() => {
        if (!meta) return;

        const lastValidPage = Math.max(
            1,
            meta.totalPages,
        );

        if (page > lastValidPage) {
            setPage(lastValidPage);
        }
    }, [meta, page]);

    // Cập nhật trạng thái đơn hàng
    const mutation = useMutation({
        mutationFn: ({
            id,
            status,
        }: {
            id: string;
            status: OrderStatus;
        }) => adminOrdersApi.updateStatus(id, status),

        onSuccess: () => {
            setPendingStatus(null);

            notify.success(
                'Đã cập nhật đơn hàng',
            );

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

    function handleResetFilters() {
        setSearch('');
        setDebouncedSearch('');
        setStatus('');
        setPage(1);
    }

    function handleConfirmUpdateStatus() {
        if (!pendingStatus || mutation.isPending) {
            return;
        }

        mutation.mutate({
            id: pendingStatus.orderId,
            status: pendingStatus.nextStatus,
        });
    }

    function handleUpdateStatus(
        id: string,
        nextStatus: OrderStatus,
    ) {
        if (mutation.isPending) return;

        const order = orders.find(
            item => item.id === id,
        );

        if (!order) return;

        setPendingStatus({
            orderId: order.id,
            orderNumber: order.orderNumber,
            currentStatus: order.status,
            nextStatus,
        });
    }

    function renderActions(
        item: (typeof orderViewModels)[number],
    ) {
        return (
            <AdminOrderActions
                orderId={item.order.id}
                nextStatus={item.nextStatus}
                payment={item.payment}
                canConfirmPayment={item.canConfirmPayment}
                disabled={mutation.isPending}
                onUpdateStatus={handleUpdateStatus}
                onConfirmPayment={setSelectedPayment}
            />
        );
    }

    return (
        <div className="space-y-6">

            {/* Confirm order status dialog */}
            {pendingStatus && (
                <ConfirmDialog
                    open={true}
                    title="Xác nhận cập nhật đơn hàng"
                    description="Bạn có chắc chắn muốn chuyển trạng thái đơn hàng này không?"
                    confirmText="Xác nhận"
                    cancelText="Quay lại"
                    loading={mutation.isPending}
                    variant={
                        pendingStatus.nextStatus === 'CANCELLED'
                            ? 'danger'
                            : 'default'
                    }
                    onClose={() => setPendingStatus(null)}
                    onConfirm={handleConfirmUpdateStatus}
                >
                    <div className="space-y-4 rounded-xl border border-gray-100 bg-gray-50 p-4">
                        <div>
                            <p className="text-xs text-gray-500">
                                Mã đơn hàng
                            </p>

                            <p className="mt-1 break-all text-xs font-semibold text-gray-900">
                                {pendingStatus.orderNumber}
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-center gap-3">
                            <OrderStatusBadge
                                status={pendingStatus.currentStatus}
                            />

                            <ArrowRight
                                size={17}
                                className="shrink-0 text-gray-400"
                            />

                            <OrderStatusBadge
                                status={pendingStatus.nextStatus}
                            />
                        </div>
                    </div>
                </ConfirmDialog>
            )}

            {/* Confirm payment modal */}
            {selectedPayment && (
                <ConfirmPaymentModal
                    key={selectedPayment.id}
                    payment={selectedPayment}
                    onClose={() => setSelectedPayment(null)}
                />
            )}

            {/* Page header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <p className="mb-1 text-xs font-medium uppercase tracking-widest text-gray-400">
                        Quản lý cửa hàng
                    </p>

                    <h1 className="text-2xl font-bold tracking-tight text-black">
                        Đơn hàng
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Quản lý danh sách đơn hàng và trạng thái thanh toán.
                    </p>
                </div>
            </div>

            {/* Order table */}
            <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">

                <div className="space-y-4 border-b border-gray-100 p-5">

                    {/* Filters */}
                    <div className="flex flex-wrap items-center gap-3">

                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-gray-100 p-2.5">
                                <ShoppingBag size={19} />
                            </div>

                            <div>
                                <h2 className="font-semibold text-gray-900">
                                    Danh sách đơn hàng
                                </h2>

                                <p className="mt-1 text-xs text-gray-400">
                                    {meta?.total ?? 0} đơn hàng
                                </p>
                            </div>
                        </div>

                        {/* Search */}
                        <div className="relative w-full max-w-lg shrink-0">
                            <Search
                                size={17}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                            />

                            <input
                                type="text"
                                aria-label="Tìm đơn hàng"
                                value={search}
                                maxLength={100}
                                onChange={event =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Tìm mã đơn, khách hàng..."
                                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-10 text-sm outline-none focus:border-black"
                            />

                            {search && (
                                <button
                                    type="button"
                                    aria-label="Xóa từ khóa"
                                    onClick={() => setSearch('')}
                                    className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-md text-gray-500 hover:bg-gray-200 hover:text-gray-900"
                                >
                                    <X
                                        size={17}
                                        aria-hidden="true"
                                    />
                                </button>
                            )}
                        </div>

                        {/* Status filter */}
                        <select
                            aria-label="Lọc trạng thái"
                            value={status}
                            onChange={event => {
                                setStatus(
                                    event.target.value as OrderStatus | '',
                                );

                                setPage(1);
                            }}
                            className="rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-black"
                        >
                            <option value="">
                                Tất cả trạng thái
                            </option>

                            {Object.entries(ORDER_STATUS_LABELS)
                                .map(([value, label]) => (
                                    <option
                                        key={value}
                                        value={value}
                                    >
                                        {label}
                                    </option>
                                ))}
                        </select>

                        {/* Reset filters */}
                        <button
                            type="button"
                            onClick={handleResetFilters}
                            disabled={
                                !search &&
                                !debouncedSearch &&
                                !status &&
                                page === 1
                            }
                            title="Xóa tất cả bộ lọc"
                            className="flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-medium transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <RotateCcw size={16} />
                            Xóa bộ lọc
                        </button>

                        {/* Refresh */}
                        <button
                            type="button"
                            onClick={() => void query.refetch()}
                            disabled={refreshing}
                            title="Tải lại danh sách"
                            aria-label="Tải lại danh sách"
                            className="rounded-xl border border-gray-200 p-2.5 transition hover:bg-gray-50 disabled:opacity-50"
                        >
                            <RefreshCw
                                size={17}
                                className={
                                    refreshing
                                        ? 'animate-spin'
                                        : ''
                                }
                            />
                        </button>
                    </div>
                </div>

                {/* Error */}
                {error && (
                    <div
                        role="alert"
                        className="m-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600"
                    >
                        {error}
                    </div>
                )}

                {/* Loading & Table */}
                {loading ? (
                    <div className="p-12 text-center text-sm text-gray-500">
                        Đang tải danh sách đơn hàng...
                    </div>
                ) : !error ? (
                    <ResponsiveCollection
                        mobile={
                            orderViewModels.length > 0 ? (
                                orderViewModels.map(item => (
                                    <AdminOrderCard
                                        key={item.order.id}
                                        order={item.order}
                                        actions={renderActions(item)}
                                    />
                                ))
                            ) : (
                                <div className="col-span-2 py-12 text-center text-sm text-gray-400">
                                    Không tìm thấy đơn hàng nào.
                                </div>
                            )
                        }
                        desktop={
                            <div className="w-full overflow-x-auto">

                                <table className="w-full min-w-[1100px] table-fixed text-left text-sm">

                                    <colgroup>
                                        <col className="w-[22%]" />
                                        <col className="w-[17%]" />
                                        <col className="w-[13%]" />
                                        <col className="w-[16%]" />
                                        <col className="w-[14%]" />
                                        <col className="w-[18%]" />
                                    </colgroup>

                                    <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                                        <tr>
                                            <th className="px-6 py-4 font-medium">
                                                Mã đơn hàng
                                            </th>

                                            <th className="px-6 py-4 font-medium">
                                                Khách hàng
                                            </th>

                                            <th className="px-6 py-4 font-medium">
                                                Tổng tiền
                                            </th>

                                            <th className="px-6 py-4 font-medium">
                                                Thanh toán
                                            </th>

                                            <th className="px-6 py-4 font-medium">
                                                Trạng thái
                                            </th>

                                            <th className="px-6 py-4 text-right font-medium">
                                                Thao tác
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-gray-100">
                                        {orderViewModels.map(item => {
                                            const { order, payment } = item;

                                            return (
                                                <tr
                                                    key={order.id}
                                                    className="transition hover:bg-gray-50"
                                                >

                                                    {/* Order number */}
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-3">

                                                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-gray-50">
                                                                <ShoppingBag
                                                                    size={22}
                                                                    className="text-gray-400"
                                                                />
                                                            </div>

                                                            <div className="min-w-0">
                                                                <p
                                                                    title={order.orderNumber}
                                                                    className="max-w-[250px] truncate font-semibold text-gray-900"
                                                                >
                                                                    {order.orderNumber}
                                                                </p>

                                                                <p className="mt-1 truncate text-xs text-gray-400">
                                                                    {formatOrderDate(order.createdAt)}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </td>

                                                    {/* Customer */}
                                                    <td className="px-6 py-4">
                                                        <div className="min-w-0">
                                                            <p className="truncate font-medium text-gray-900">
                                                                {order.recipient.name}
                                                            </p>

                                                            <p className="mt-1 truncate text-xs text-gray-400">
                                                                {order.recipient.phone}
                                                            </p>
                                                        </div>
                                                    </td>

                                                    {/* Total amount */}
                                                    <td className="px-6 py-4 font-medium text-gray-900">
                                                        {formatMoney(order.totalAmount)}
                                                    </td>

                                                    {/* Payment */}
                                                    <td className="px-6 py-4">
                                                        <AdminOrderPayment
                                                            payment={payment}
                                                        />
                                                    </td>

                                                    {/* Order status */}
                                                    <td className="px-6 py-4">
                                                        <OrderStatusBadge
                                                            status={order.status}
                                                        />
                                                    </td>

                                                    {/* Actions */}
                                                    <td className="px-6 py-4">
                                                        {renderActions(item)}
                                                    </td>
                                                </tr>
                                            );
                                        })}

                                        {/* Empty state */}
                                        {orders.length === 0 && (
                                            <tr>
                                                <td
                                                    colSpan={6}
                                                    className="px-6 py-16 text-center text-gray-400"
                                                >
                                                    Không tìm thấy đơn hàng nào.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        }
                    />
                ) : null}

                {/* Pagination */}
                {!error &&
                    !loading &&
                    meta &&
                    meta.totalPages > 1 && (
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-6 py-4">

                            <p className="text-sm text-gray-500">
                                Tổng {meta.total} đơn hàng · Trang {meta.page}/
                                {meta.totalPages}
                            </p>

                            <div className="flex items-center gap-2">

                                <button
                                    type="button"
                                    disabled={page <= 1 || refreshing}
                                    onClick={() =>
                                        setPage(value =>
                                            Math.max(1, value - 1),
                                        )
                                    }
                                    className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    <ChevronLeft size={16} />
                                    Trước
                                </button>

                                <button
                                    type="button"
                                    disabled={
                                        page >= meta.totalPages ||
                                        refreshing
                                    }
                                    onClick={() =>
                                        setPage(value => value + 1)
                                    }
                                    className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Sau
                                    <ChevronRight size={16} />
                                </button>
                            </div>
                        </div>
                    )}
            </section>
        </div>
    );
}