import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';

import { useAuth } from '../../auth/hooks/useAuth';

import { cartApi } from '../api/cart.api';

export const cartKeys = {
  all: ['cart'] as const,

  detail: (userId: string | undefined) =>
    ['cart', userId] as const,
};

export function useCart() {
  const {
    user,
    isAuthenticated,
  } = useAuth();

  return useQuery({
    queryKey: cartKeys.detail(user?.id),
    queryFn: cartApi.getCart,

    enabled:
      isAuthenticated && Boolean(user?.id),

    staleTime: 15_000,
    refetchOnWindowFocus: true,
  });
}

export function useCartActions() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const queryKey = cartKeys.detail(user?.id);

  const refreshCart = () =>
    queryClient.invalidateQueries({
      queryKey,
    });

  const updateItem = useMutation({
    mutationFn: ({
      id,
      quantity,
    }: {
      id: string;
      quantity: number;
    }) =>
      cartApi.updateItem(id, { quantity }),

    onSettled: refreshCart,
  });

  const removeItem = useMutation({
    mutationFn: cartApi.removeItem,
    onSettled: refreshCart,
  });

  const clearCart = useMutation({
    mutationFn: cartApi.clearCart,
    onSettled: refreshCart,
  });

  return {
    updateItem,
    removeItem,
    clearCart,

    isPending:
      updateItem.isPending ||
      removeItem.isPending ||
      clearCart.isPending,
  };
}