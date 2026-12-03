import {
    useQuery,
    useMutation,
    useQueryClient,
} from '@tanstack/react-query';

import { brandsApi } from '../api/brand.api';

import type {
    Brand,
} from '../types/brand.types';

export const adminBrandKeys = {
    all: ['admin', 'brands'] as const,
};

const EMPTY_BRANDS: Brand[] = [];

export function useAdminBrands() {
    const queryClient = useQueryClient();

    const query = useQuery({
        queryKey: adminBrandKeys.all,
        queryFn: () => brandsApi.getAll(),
        staleTime: 60 * 1000,
    });

    const deleteMutation = useMutation({
        mutationFn: (brandId: string) =>
            brandsApi.remove(brandId),

        onSuccess: async () => {
            await invalidateBrands();
        },
    });

    async function invalidateBrands() {
        await queryClient.invalidateQueries({
            queryKey: adminBrandKeys.all,
        });
    }

    return {
        brands: query.data ?? EMPTY_BRANDS,

        loading: query.isPending,
        refreshing: query.isFetching,
        error: query.error,

        refresh: query.refetch,
        invalidateBrands,

        deleteBrand: deleteMutation.mutateAsync,
        deleting: deleteMutation.isPending,
    };
}