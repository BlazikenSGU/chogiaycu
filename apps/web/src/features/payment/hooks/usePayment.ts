import {
    useQuery,
} from '@tanstack/react-query';

import {
    useAuth,
} from '../../auth/hooks/useAuth';

import {
    paymentApi,
} from '../api/payment.api';

export const paymentKeys = {
    detail: (
        userId: string | undefined,
        orderId: string,
    ) =>
        ['payment', userId, orderId] as const,

    instructions: (
        userId: string | undefined,
        orderId: string,
    ) =>
        ['payment', 'instructions', userId, orderId] as const,
};

export function usePayment(orderId: string) {
    const { user } = useAuth();

    const paymentQuery = useQuery({
        queryKey:
            paymentKeys.detail(user?.id, orderId),

        queryFn: () =>
            paymentApi.getDetail(orderId),

        enabled:
            Boolean(user?.id && orderId),

        retry: false,

        refetchInterval: query => {
            const payment = query.state.data;

            if (
                payment?.status === 'PENDING' &&
                payment.orderStatus === 'PENDING_PAYMENT' &&
                !payment.isExpired
            ) {
                return 10_000;
            }

            return false;
        },

        refetchOnWindowFocus: true,
        refetchOnReconnect: true,
        refetchIntervalInBackground: false,
    });

    const payment = paymentQuery.data;

    const instructionsQuery = useQuery({
        queryKey:
            paymentKeys.instructions(user?.id, orderId),

        queryFn: () =>
            paymentApi.getInstructions(orderId),

        enabled:
            Boolean(user?.id && orderId) &&
            payment?.method === 'BANK_TRANSFER' &&
            payment.status === 'PENDING' &&
            payment.orderStatus === 'PENDING_PAYMENT' &&
            !payment.isExpired,

        retry: false,

        staleTime: Infinity,
    });

    return {
        payment,
        paymentQuery,
        instructionsQuery,
        instructions: instructionsQuery.data,
    };
}