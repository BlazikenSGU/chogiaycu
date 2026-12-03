import { useState } from 'react';

import {
    ArrowLeft,
    ShoppingBag,
} from 'lucide-react';

import { Link, useNavigate, } from 'react-router-dom';
import { notify } from '../../../lib/notify';

import {
    useCart,
    useCartActions,
} from '../hooks/useCart';

import CartItemCard from '../components/CartItemCard';
import CartSummary from '../components/CartSummary';
import CartEmptyState from '../components/CartEmptyState';

import Footer from '../../../app/layouts/components/Footer';
import ErrorState from '../../../components/common/ErrorState';

export default function CartPage() {
    const {
        data: cart,
        isPending,
        isError,
        refetch,
    } = useCart();

    const actions = useCartActions();

    const [excludedIds, setExcludedIds] =
        useState<string[]>([]);

    const items = cart?.items ?? [];

    const availableItems = items.filter(
        (item) => item.available,
    );

    const selectedItems = availableItems.filter(
        (item) => !excludedIds.includes(item.id),
    );

    const allSelected =
        availableItems.length > 0 &&
        selectedItems.length === availableItems.length;

    const totalPrice = selectedItems.reduce(
        (sum, item) => sum + item.subtotal,
        0,
    );

    const selectedCount = selectedItems.reduce(
        (sum, item) => sum + item.quantity,
        0,
    );

    const navigate = useNavigate();

    function toggleItem(
        id: string,
        checked: boolean,
    ) {
        setExcludedIds((previous) =>
            checked
                ? previous.filter((value) => value !== id)
                : [...new Set([...previous, id])],
        );
    }

    function toggleAll(checked: boolean) {
        setExcludedIds(
            checked
                ? []
                : availableItems.map((item) => item.id),
        );
    }

    function handleError(error: unknown) {
        notify.apiError(
            error,
            'Không thể cập nhật giỏ hàng',
        );
    }

    return (
        <div className="flex min-h-screen flex-col bg-white text-[#171717]">
            <header className="border-b border-neutral-100">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 md:px-8">
                    <Link
                        to="/"
                        aria-label="Về trang chủ"
                        className="rounded-full bg-neutral-100 p-3"
                    >
                        <ArrowLeft size={20} />
                    </Link>

                    <h1 className="text-xl font-bold">
                        Giỏ hàng
                    </h1>

                    <ShoppingBag size={23} />
                </div>
            </header>

            <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-8 md:px-8">
                {isPending ? (
                    <div className="animate-pulse space-y-4">
                        {[1, 2, 3].map((id) => (
                            <div
                                key={id}
                                className="h-32 rounded-2xl bg-neutral-100"
                            />
                        ))}
                    </div>
                ) : isError ? (
                    <ErrorState
                        message="Không thể tải giỏ hàng"
                        onRetry={() => void refetch()}
                    />
                ) : items.length === 0 ? (
                    <CartEmptyState />
                ) : (
                    <div className="grid items-start gap-8 lg:grid-cols-[1fr_360px]">
                        <section>
                            <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
                                <label className="flex items-center gap-3 text-sm font-medium">
                                    <input
                                        type="checkbox"
                                        checked={allSelected}
                                        disabled={
                                            actions.isPending ||
                                            availableItems.length === 0
                                        }
                                        onChange={(event) =>
                                            toggleAll(event.target.checked)
                                        }
                                        className="h-5 w-5 accent-black"
                                    />

                                    Chọn tất cả ({items.length})
                                </label>

                                <button
                                    type="button"
                                    disabled={actions.isPending}
                                    onClick={() => {
                                        if (
                                            !window.confirm(
                                                'Xóa toàn bộ giỏ hàng?',
                                            )
                                        ) return;

                                        actions.clearCart.mutate(
                                            undefined,
                                            { onError: handleError },
                                        );
                                    }}
                                    className="text-xs text-neutral-500 hover:text-red-500"
                                >
                                    Xóa tất cả
                                </button>
                            </div>

                            {items.map((item) => (
                                <CartItemCard
                                    key={item.id}
                                    item={item}
                                    selected={
                                        item.available &&
                                        !excludedIds.includes(item.id)
                                    }
                                    disabled={actions.isPending}
                                    onSelect={(checked) =>
                                        toggleItem(item.id, checked)
                                    }
                                    onQuantityChange={(quantity) =>
                                        actions.updateItem.mutate(
                                            {
                                                id: item.id,
                                                quantity,
                                            },
                                            { onError: handleError },
                                        )
                                    }
                                    onRemove={() =>
                                        actions.removeItem.mutate(
                                            item.id,
                                            { onError: handleError },
                                        )
                                    }
                                />
                            ))}
                        </section>

                        <CartSummary
                            selectedCount={selectedCount}
                            totalPrice={totalPrice}
                            disabled={actions.isPending}
                            onCheckout={() => {
                                const params = new URLSearchParams();

                                selectedItems.forEach((item) => {
                                    params.append('item', item.id);
                                });

                                navigate(`/checkout?${params.toString()}`);
                            }}
                        />
                    </div>
                )}
            </main>

            <Footer />
        </div>
    );
}