import { useState } from 'react';

import { Link } from 'react-router-dom';

import {
    ArrowLeft,
    Search,
    ShoppingBag,
} from 'lucide-react';

import {
    useOrders,
} from '../hooks/useOrders';

import type {
    OrderGroup,
    OrderItem,
} from '../types/order.types';

import OrderTabs from '../components/OrderTabs';
import OrderCard from '../components/OrderCard';
import OrderEmptyState from '../components/OrderEmptyState';

import LeaveReviewModal from '../../review/components/LeaveReviewModal';

export default function MyOrdersPage() {
    const [group, setGroup] =
        useState<OrderGroup>('ONGOING');

    const [search, setSearch] = useState('');

    const [appliedSearch, setAppliedSearch] =
        useState('');

    const [page, setPage] = useState(1);

    const [reviewItem, setReviewItem] =
        useState<OrderItem | null>(null);

    const query = useOrders({
        group,
        page,
        limit: 10,
        search: appliedSearch || undefined,
    });

    return (
        <div className="min-h-screen bg-white text-neutral-900">
            <header className="border-b border-neutral-100">
                <div className="mx-auto flex max-w-5xl items-center gap-4 px-5 py-5">
                    <Link
                        to="/profile"
                        aria-label="Quay lại"
                        className="rounded-full bg-neutral-100 p-3"
                    >
                        <ArrowLeft size={20} />
                    </Link>

                    <h1 className="flex-1 text-xl font-bold">
                        Đơn hàng của tôi
                    </h1>

                    <ShoppingBag size={24} />
                </div>
            </header>

            <main className="mx-auto max-w-5xl px-5 py-6">
                <form
                    onSubmit={event => {
                        event.preventDefault();
                        setPage(1);
                        setAppliedSearch(search.trim());
                    }}
                    className="mb-5 flex items-center gap-3 rounded-full bg-neutral-100 px-5 py-3"
                >
                    <Search size={20} />

                    <input
                        value={search}
                        maxLength={100}
                        onChange={event =>
                            setSearch(event.target.value)
                        }
                        placeholder="Tìm kiếm mã đơn hàng..."
                        className="min-w-0 flex-1 bg-transparent text-sm outline-none"
                    />

                    <button type="submit">
                        Tìm
                    </button>
                </form>

                <OrderTabs
                    value={group}
                    onChange={value => {
                        setGroup(value);
                        setPage(1);
                    }}
                />

                <div className="mt-6 space-y-4">
                    {query.isPending ? (
                        [1, 2, 3].map(value => (
                            <div
                                key={value}
                                className="h-48 animate-pulse rounded-3xl bg-neutral-100"
                            />
                        ))
                    ) : query.isError ? (
                        <div className="py-16 text-center">
                            <p>Không thể tải đơn hàng</p>

                            <button
                                onClick={() =>
                                    void query.refetch()
                                }
                                className="mt-4 underline"
                            >
                                Thử lại
                            </button>
                        </div>
                    ) : !query.data?.items.length ? (
                        <OrderEmptyState />
                    ) : (
                        query.data.items.map(order => (
                            <OrderCard
                                key={order.id}
                                order={order}
                                onReview={setReviewItem}
                            />
                        ))
                    )}
                </div>

                {(query.data?.meta.totalPages ?? 0) > 1 && (
                    <div className="mt-8 flex items-center justify-center gap-5">
                        <button
                            disabled={page <= 1}
                            onClick={() =>
                                setPage(value => value - 1)
                            }
                            className="rounded-full border px-5 py-2 disabled:opacity-30"
                        >
                            Trước
                        </button>

                        <span>
                            {page} / {query.data?.meta.totalPages}
                        </span>

                        <button
                            disabled={
                                page >= (query.data?.meta.totalPages ?? 0)
                            }
                            onClick={() =>
                                setPage(value => value + 1)
                            }
                            className="rounded-full border px-5 py-2 disabled:opacity-30"
                        >
                            Sau
                        </button>
                    </div>
                )}
            </main>

            {reviewItem && (
                <LeaveReviewModal
                    key={reviewItem.id}
                    item={reviewItem}
                    onClose={() => setReviewItem(null)}
                />
            )}
        </div>
    );
}