import { useQuery } from '@tanstack/react-query';

import { checkoutApi } from '../api/checkout.api';

import { useAuth } from '../../auth/hooks/useAuth';

export function usePaymentMethods(
    open: boolean,
) {
    const { user } = useAuth();

    return useQuery({
        queryKey: [
            'payment-methods',
            user?.id,
        ],

        queryFn:
            checkoutApi.getPaymentMethods,

        enabled:
            open && Boolean(user?.id),

        staleTime: 0,

        refetchOnMount: 'always',

        refetchOnWindowFocus: true,

        refetchOnReconnect: true,

        retry: 1,
    });
}