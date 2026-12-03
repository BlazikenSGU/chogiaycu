import {
    useMemo,
    useState,
} from 'react';

import {
    useQueryClient,
} from '@tanstack/react-query';

import {
    Link,
    useSearchParams,
} from 'react-router-dom';

import {
    ArrowLeft,
    ChevronRight,
    MapPin,
    ShoppingBag,
    TicketPercent,
    Truck,
} from 'lucide-react';

import {
    useAuth,
} from '../../auth/hooks/useAuth';

import {
    checkoutKeys,
    useCheckout,
} from '../hooks/useCheckout';

import CheckoutOrderList from '../components/CheckoutOrderList';
import CheckoutSummary from '../components/CheckoutSummary';

import AddressFormModal from '../components/AddressFormModal';
import ShippingAddressModal from '../components/ShippingAddressModal';
import ShippingMethodModal from '../components/ShippingMethodModal';
import PromotionModal from '../components/PromotionModal';
import PaymentMethodModal from '../components/PaymentMethodModal';

import Footer from '../../../app/layouts/components/Footer';
import ErrorState from '../../../components/common/ErrorState';

import type {
    ReactNode,
} from 'react';

import type {
    Address,
} from '../types/checkout.types';

type ModalType =
    | 'address'
    | 'address-form'
    | 'shipping'
    | 'promotion'
    | 'payment'
    | null;

function SelectionRow({
    icon,
    title,
    description,
    onClick,
}: {
    icon: ReactNode;
    title: string;
    description: string;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            className="flex w-full items-center gap-4 rounded-2xl border border-neutral-200 p-4 text-left hover:border-black"
        >
            <span className="rounded-full bg-neutral-100 p-3">
                {icon}
            </span>

            <span className="min-w-0 flex-1">
                <span className="block font-semibold">
                    {title}
                </span>

                <span className="mt-1 block text-sm text-neutral-500">
                    {description}
                </span>
            </span>

            <ChevronRight size={20} />
        </button>
    );
}

export default function CheckoutPage() {
    const [searchParams] =
        useSearchParams();

    const cartItemIds = useMemo(
        () => [...new Set(searchParams.getAll('item'))],
        [searchParams],
    );

    const { user } = useAuth();

    const queryClient = useQueryClient();

    const checkout =
        useCheckout(cartItemIds);

    const [modal, setModal] =
        useState<ModalType>(null);

    const closeModal = () => setModal(null);

    function handleAddressCreated(address: Address) {
        queryClient.setQueryData<Address[]>(
            checkoutKeys.addresses(user?.id),

            previous => [
                address,
                ...(previous ?? [])
                    .filter(item => item.id !== address.id)
                    .map(item =>
                        address.isDefault
                            ? { ...item, isDefault: false }
                            : item,
                    ),
            ],
        );

        checkout.setAddressId(address.id);

        void queryClient.invalidateQueries({
            queryKey:
                checkoutKeys.addresses(user?.id),
        });

        setModal('address');
    }

    if (cartItemIds.length === 0) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center gap-5">
                <ShoppingBag size={48} />

                <h1 className="text-xl font-bold">
                    Chưa có sản phẩm được chọn
                </h1>

                <Link
                    to="/cart"
                    className="rounded-full bg-black px-8 py-3 text-white"
                >
                    Quay lại giỏ hàng
                </Link>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen flex-col bg-white text-[#171717]">
            <header className="border-b border-neutral-100">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 md:px-8">
                    <Link
                        to="/cart"
                        aria-label="Quay lại giỏ hàng"
                        className="rounded-full bg-neutral-100 p-3"
                    >
                        <ArrowLeft size={20} />
                    </Link>

                    <h1 className="text-xl font-bold">
                        Thanh toán
                    </h1>

                    <ShoppingBag size={23} />
                </div>
            </header>

            <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-8 md:px-8">
                <div className="grid items-start gap-8 lg:grid-cols-[1fr_360px]">
                    <section className="space-y-7">

                        <div className="space-y-3">
                            <h2 className="text-lg font-bold">
                                Địa chỉ giao hàng
                            </h2>

                            {checkout.addressesQuery.isError ? (
                                <ErrorState
                                    message="Không thể tải địa chỉ"
                                    onRetry={() =>
                                        void checkout.addressesQuery.refetch()
                                    }
                                />
                            ) : (
                                <SelectionRow
                                    icon={<MapPin size={22} />}
                                    title={
                                        checkout.address?.label ??
                                        'Thêm địa chỉ giao hàng'
                                    }
                                    description={
                                        checkout.address
                                            ? [
                                                checkout.address.recipientName,
                                                checkout.address.phone,
                                                checkout.address.addressLine,
                                                checkout.address.ward,
                                                checkout.address.province,
                                            ].join(' · ')
                                            : 'Chọn địa chỉ nhận hàng'
                                    }
                                    onClick={() =>
                                        setModal('address')
                                    }
                                />
                            )}
                        </div>

                        {checkout.previewQuery.isError ? (
                            <ErrorState
                                message="Không thể kiểm tra đơn hàng. Vui lòng kiểm tra sản phẩm, địa chỉ hoặc mã giảm giá."
                                onRetry={() =>
                                    void checkout.previewQuery.refetch()
                                }
                            />
                        ) : checkout.preview ? (
                            <CheckoutOrderList
                                items={checkout.preview.items}
                            />
                        ) : checkout.previewQuery.isFetching ? (
                            <div className="h-40 animate-pulse rounded-2xl bg-neutral-100" />
                        ) : (
                            <p className="text-sm text-neutral-500">
                                Chọn địa chỉ và vận chuyển
                                để xem chi tiết đơn hàng.
                            </p>
                        )}

                        <div className="space-y-3">
                            <h2 className="text-lg font-bold">
                                Vận chuyển
                            </h2>

                            {checkout.shippingQuery.isError ? (
                                <ErrorState
                                    message="Không thể tải vận chuyển"
                                    onRetry={() =>
                                        void checkout.shippingQuery.refetch()
                                    }
                                />
                            ) : (
                                <SelectionRow
                                    icon={<Truck size={22} />}
                                    title={
                                        checkout.shipping?.name ??
                                        'Chọn vận chuyển'
                                    }
                                    description={
                                        checkout.shipping
                                            ? `${checkout.shipping.estimatedDays} · ${checkout.shipping.fee.toLocaleString('vi-VN')} ₫`
                                            : 'Chọn phương thức phù hợp'
                                    }
                                    onClick={() =>
                                        setModal('shipping')
                                    }
                                />
                            )}
                        </div>

                        <div className="space-y-3">
                            <h2 className="text-lg font-bold">
                                Khuyến mãi
                            </h2>

                            <SelectionRow
                                icon={<TicketPercent size={22} />}
                                title={
                                    checkout.promotionCode ||
                                    'Thêm mã giảm giá'
                                }
                                description={
                                    checkout.promotionCode
                                        ? 'Thay đổi hoặc bỏ mã giảm giá'
                                        : 'Sử dụng voucher cho đơn hàng'
                                }
                                onClick={() =>
                                    setModal('promotion')
                                }
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="customer-note"
                                className="mb-3 block text-lg font-bold"
                            >
                                Ghi chú đơn hàng
                            </label>

                            <textarea
                                id="customer-note"
                                rows={3}
                                maxLength={500}
                                value={checkout.customerNote}
                                onChange={event =>
                                    checkout.setCustomerNote(
                                        event.target.value,
                                    )
                                }
                                placeholder="Ghi chú cho người bán..."
                                className="w-full resize-none rounded-2xl border border-neutral-200 p-4 outline-none focus:border-black"
                            />

                            <p className="text-right text-xs text-neutral-400">
                                {checkout.customerNote.length}/500
                            </p>
                        </div>
                    </section>

                    <CheckoutSummary
                        pricing={checkout.preview}
                        loading={checkout.isSubmitting}
                        disabled={
                            !checkout.preview ||
                            checkout.previewQuery.isFetching ||
                            checkout.previewQuery.isError
                        }
                        onContinue={() =>
                            setModal('payment')
                        }
                    />
                </div>
            </main>

            <Footer />

            <ShippingAddressModal
                open={modal === 'address'}
                addresses={checkout.addresses}
                selectedId={checkout.address?.id}
                onSelect={checkout.setAddressId}
                onClose={closeModal}
                onAdd={() => setModal('address-form')}
            />

            <AddressFormModal
                open={modal === 'address-form'}
                onClose={() => setModal('address')}
                onCreated={handleAddressCreated}
            />

            <ShippingMethodModal
                open={modal === 'shipping'}
                methods={checkout.shippingMethods}
                selectedId={checkout.shipping?.id}
                onSelect={checkout.setShippingId}
                onClose={closeModal}
            />

            {modal === 'promotion' && (
                <PromotionModal
                    open
                    promotions={checkout.promotions}
                    selectedCode={checkout.promotionCode}
                    subtotal={checkout.preview?.subtotal ?? 0}
                    onClose={closeModal}
                    onApply={checkout.applyPromotion}
                />
            )}

            {modal === 'payment' && (
                <PaymentMethodModal
                    open
                    total={checkout.preview?.totalAmount ?? 0}
                    loading={checkout.isSubmitting}
                    onClose={closeModal}
                    onConfirm={method =>
                        void checkout.placeOrder(method)
                    }
                />
            )}
        </div>
    );
}