import api from '../../../lib/api';

import type {
    Order,
    OrderStatus,
    OrderQuery,
    OrderListResponse,
} from '../types/order.types';

export const adminOrdersApi = {
    async getAll(params: OrderQuery) {
        const response =
            await api.get<OrderListResponse>(
                '/admin/orders',
                { params },
            );

        return response.data;
    },

    async getById(id: string) {
        const response =
            await api.get<Order>(
                `/admin/orders/${id}`,
            );

        return response.data;
    },

    async updateStatus(
        id: string,
        status: OrderStatus,
    ) {
        const response =
            await api.patch<Order>(
                `/admin/orders/${id}/status`,
                { status },
            );

        return response.data;
    },

    async cancel(id: string) {
        const response =
            await api.patch<Order>(
                `/admin/orders/${id}/cancel`,
            );

        return response.data;
    },

    async confirmPayment(
        paymentId: string,
        data: {
            receivedAmount: number;
            transactionRef?: string;
        },
    ) {
        const response =
            await api.patch(
                `/admin/payments/${paymentId}/confirm`,
                data,
            );

        return response.data;
    },
};