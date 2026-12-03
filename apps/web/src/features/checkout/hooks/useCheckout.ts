import {
    useRef,
    useState,
} from 'react';

import {
    useMutation,
    useQuery,
    useQueryClient,
} from '@tanstack/react-query';

import {
    useNavigate,
} from 'react-router-dom';

import {
    useAuth,
} from '../../auth/hooks/useAuth';

import {
    cartKeys,
} from '../../cart/hooks/useCart';

import {
    checkoutApi,
} from '../api/checkout.api';

import {
    ordersApi,
} from '../../order/api/orders.api';

import {
    notify,
} from '../../../lib/notify';

import type {
    CheckoutPreviewDto,
    CreateOrderDto,
    PaymentMethod,
} from '../types/checkout.types';

export const checkoutKeys = {
    addresses: (userId?: string) =>
        ['checkout', 'addresses', userId] as const,

    shipping: ['checkout', 'shipping'] as const,

    promotions: (userId?: string) =>
        ['checkout', 'promotions', userId] as const,

    preview: (
        userId: string | undefined,
        data: CheckoutPreviewDto,
    ) =>
        ['checkout', 'preview', userId, data] as const,
};

export function useCheckout(cartItemIds: string[]) {
    const { user } = useAuth();

    const navigate = useNavigate();

    const queryClient = useQueryClient();

    const [selectedAddressId, setAddressId] =
        useState<string | null>(null);

    const [selectedShippingId, setShippingId] =
        useState<string | null>(null);

    const [promotionCode, setPromotionCode] =
        useState('');

    const [customerNote, setCustomerNote] =
        useState('');

    const submitLock = useRef(false);

    const addressesQuery = useQuery({
        queryKey: checkoutKeys.addresses(user?.id),
        queryFn: checkoutApi.getAddresses,
        enabled: Boolean(user?.id),
    });

    const shippingQuery = useQuery({
        queryKey: checkoutKeys.shipping,
        queryFn: checkoutApi.getShippingMethods,
        staleTime: 60_000,
    });

    const promotionsQuery = useQuery({
        queryKey: checkoutKeys.promotions(user?.id),
        queryFn: checkoutApi.getPromotions,
        enabled: Boolean(user?.id),
    });

    const addresses = addressesQuery.data ?? [];

    const shippingMethods = shippingQuery.data ?? [];

    const address =
        addresses.find(
            item => item.id === selectedAddressId,
        ) ??
        addresses.find(item => item.isDefault) ??
        addresses[0];

    const shipping =
        shippingMethods.find(
            item => item.id === selectedShippingId,
        ) ??
        shippingMethods[0];

    const previewDto: CheckoutPreviewDto = {
        cartItemIds,
        addressId: address?.id ?? '',
        shippingMethodId: shipping?.id ?? '',
        promotionCode: promotionCode || undefined,
    };

    const previewEnabled =
        Boolean(user?.id) &&
        Boolean(address?.id) &&
        Boolean(shipping?.id) &&
        cartItemIds.length > 0;

    const previewQuery = useQuery({
        queryKey: checkoutKeys.preview(
            user?.id,
            previewDto,
        ),

        queryFn: () =>
            checkoutApi.preview(previewDto),

        enabled: previewEnabled,

        retry: false,

        staleTime: 0,
    });

    const applyPromotion = async (code: string) => {
        if (!previewEnabled) {
            throw new Error(
                'Vui lòng chọn địa chỉ và vận chuyển trước',
            );
        }

        const normalizedCode =
            code.trim().toUpperCase();

        const nextDto = {
            ...previewDto,
            promotionCode:
                normalizedCode || undefined,
        };

        const result =
            await checkoutApi.preview(nextDto);

        queryClient.setQueryData(
            checkoutKeys.preview(user?.id, nextDto),
            result,
        );

        setPromotionCode(normalizedCode);
    };

    const createOrderMutation = useMutation({
        mutationFn: ordersApi.create,
        retry: false,
    });

    async function placeOrder(
        paymentMethod: PaymentMethod,
    ) {
        if (submitLock.current) return;

        if (
            !user?.id ||
            !previewQuery.data ||
            previewQuery.isError ||
            previewQuery.isFetching
        ) {
            notify.warning(
                'Vui lòng kiểm tra lại thông tin đơn hàng',
            );

            return;
        }

        submitLock.current = true;

        try {
            const payload = {
                ...previewDto,
                paymentMethod,
                expectedTotal:
                    previewQuery.data.totalAmount,
                customerNote:
                    customerNote.trim() || undefined,
            };

            const fingerprint =
                JSON.stringify(payload);

            const storageKey =
                `checkout-attempt:${user.id}`;

            const saved =
                sessionStorage.getItem(storageKey);

            let attempt:
                { fingerprint: string; key: string }
                | undefined;

            if (saved) {
                try {
                    attempt = JSON.parse(saved);
                } catch {
                    sessionStorage.removeItem(storageKey);
                }
            }

            if (
                attempt &&
                attempt.fingerprint !== fingerprint
            ) {
                notify.warning(
                    'Có yêu cầu đặt hàng trước đó chưa được xác minh. Vui lòng kiểm tra đơn hàng trước khi tiếp tục.',
                );

                return;
            }

            const idempotencyKey =
                attempt?.key ?? crypto.randomUUID();

            sessionStorage.setItem(
                storageKey,
                JSON.stringify({
                    fingerprint,
                    key: idempotencyKey,
                }),
            );

            const dto: CreateOrderDto = {
                ...payload,
                idempotencyKey,
            };

            const order =
                await createOrderMutation.mutateAsync(dto);

            sessionStorage.removeItem(storageKey);

            void queryClient.invalidateQueries({
                queryKey: cartKeys.detail(user.id),
            });

            if (order.status === 'CANCELLED') {
                navigate(
                    `/payment/${order.id}/expired`,
                    { replace: true },
                );

                return;
            }

            if (
                paymentMethod === 'BANK_TRANSFER' &&
                order.payment?.status !== 'PAID'
            ) {
                navigate(
                    `/payment/${order.id}`,
                    { replace: true },
                );
            } else {
                navigate(
                    `/orders/${order.id}/success`,
                    { replace: true },
                );
            }
        } catch (error) {
            notify.apiError(
                error,
                'Không thể tạo đơn hàng',
            );
        } finally {
            submitLock.current = false;
        }
    }

    return {
        addresses,
        shippingMethods,

        promotions: promotionsQuery.data ?? [],

        addressesQuery,
        shippingQuery,
        promotionsQuery,
        previewQuery,

        address,
        shipping,

        preview: previewQuery.data,

        promotionCode,
        customerNote,

        setAddressId,
        setShippingId,
        setCustomerNote,

        applyPromotion,
        placeOrder,

        isSubmitting: createOrderMutation.isPending,
    };
}