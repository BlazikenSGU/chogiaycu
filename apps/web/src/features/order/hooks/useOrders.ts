import {
    useQuery,
    useMutation,
    useQueryClient,
} from '@tanstack/react-query';

import {
    useAuth,
} from '../../auth/hooks/useAuth';

import {
    ordersApi,
} from '../api/orders.api';

import {
    notify,
} from '../../../lib/notify';

import type {
    OrderQuery,
} from '../types/order.types';

export const orderKeys = {
    all: ['orders'] as const,

    list: (
        userId: string | undefined,
        query: OrderQuery,
    ) => [
        'orders',
        userId,
        'list',
        query,
    ] as const,

    detail: (
        userId: string | undefined,
        id: string,
    ) => [
        'orders',
        userId,
        'detail',
        id,
    ] as const,
};

export function useOrders(query: OrderQuery) {
    const { user } = useAuth();

    return useQuery({
        queryKey: orderKeys.list(
            user?.id,
            query,
        ),

        queryFn: () =>
            ordersApi.getAll(query),

        enabled: Boolean(user?.id),
    });
}

export function useOrder(id: string) {
    const { user } = useAuth();

    return useQuery({
        queryKey: orderKeys.detail(
            user?.id,
            id,
        ),

        queryFn: () =>
            ordersApi.getById(id),

        enabled: Boolean(user?.id && id),

        retry: false,
    });
}

export function useCancelOrder() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ordersApi.cancel,

        onSuccess: () => {
            notify.success('Đã hủy đơn hàng');

            void queryClient.invalidateQueries({
                queryKey: orderKeys.all,
            });

            void queryClient.invalidateQueries({
                queryKey: ['payment'],
            });
        },

        onError: error => {
            notify.apiError(
                error,
                'Không thể hủy đơn hàng',
            );
        },
    });
}