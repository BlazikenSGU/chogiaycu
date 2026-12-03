import {
    useQuery,
    useMutation,
    useQueryClient,
} from '@tanstack/react-query';

import { categoriesApi } from '../api/category.api';

import type {
    Category,
} from '../types/category.types';

export const adminCategoryKeys = {
    all: ['admin', 'categories'] as const,
};

const EMPTY_CATEGORIES: Category[] = [];

export function useAdminCategories() {
    const queryClient = useQueryClient();

    const query = useQuery({
        queryKey: adminCategoryKeys.all,
        queryFn: () => categoriesApi.getAll(),
        staleTime: 60 * 1000,
    });

    const deleteMutation = useMutation({
        mutationFn: (categoryId: string) =>
            categoriesApi.remove(categoryId),

        onSuccess: async () => {
            await invalidateCategories();
        },
    });

    async function invalidateCategories() {
        await queryClient.invalidateQueries({
            queryKey: adminCategoryKeys.all,
        });
    }

    return {
        categories: query.data ?? EMPTY_CATEGORIES,

        loading: query.isPending,
        refreshing: query.isFetching,
        error: query.error,

        refresh: query.refetch,
        invalidateCategories,

        deleteCategory: deleteMutation.mutateAsync,
        deleting: deleteMutation.isPending,
    };
}