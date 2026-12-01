import {
    useMutation,
    useQueryClient,
} from '@tanstack/react-query';

import { useNavigate } from 'react-router-dom';

import { notify } from '../../../lib/notify';

import { useAuth } from '../../auth/hooks/useAuth';
import { cartApi } from '../api/cart.api';
import { cartKeys } from './useCart';

export function useAddToCart() {
    const {
        user,
        status,
        isAuthenticated,
    } = useAuth();

    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: cartApi.addItem,

        onSuccess: () => {
            notify.success(
                'Đã thêm sản phẩm vào giỏ hàng',
            );
        },

        onError: (error) => {
            notify.apiError(
                error,
                'Không thể thêm vào giỏ hàng',
            );
        },

        onSettled: () =>
            queryClient.invalidateQueries({
                queryKey: cartKeys.detail(user?.id),
            }),
    });

    function addToCart(
        productId: string,
        quantity = 1,
    ) {
        if (
            status === 'loading' ||
            mutation.isPending
        ) {
            return;
        }

        if (!isAuthenticated) {
            notify.info(
                'Vui lòng đăng nhập để thêm vào giỏ hàng',
            );

            navigate('/login');
            return;
        }

        mutation.mutate({
            productId,
            quantity,
        });
    }

    return {
        addToCart,

        isPending:
            status === 'loading' ||
            mutation.isPending,
    };
}