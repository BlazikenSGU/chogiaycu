import api from '../../../lib/api';

import type {
    CreateOrderDto,
} from '../../checkout/types/checkout.types';

import type {
    Order,
    OrderQuery,
    OrderListResponse,
} from '../types/order.types';

export const ordersApi = {
    async create(data: CreateOrderDto) {
        const response =
            await api.post<Order>(
                '/orders',
                data,
            );

        return response.data;
    },

    async getById(id: string) {
        const response =
            await api.get<Order>(
                `/orders/${encodeURIComponent(id)}`,
            );

        return response.data;
    },

    async cancel(id: string) {
        const response =
            await api.patch<Order>(
                `/orders/${encodeURIComponent(id)}/cancel`,
            );

        return response.data;
    },

    async getAll(params: OrderQuery) {
        const response =
            await api.get<OrderListResponse>(
                '/orders',
                { params },
            );

        return response.data;
    },
};