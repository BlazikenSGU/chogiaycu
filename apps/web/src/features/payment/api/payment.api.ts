import api from '../../../lib/api';

import type {
    PaymentDetail,
    PaymentInstructions,
} from '../types/payment.types';

export const paymentApi = {
    async getDetail(orderId: string) {
        const response =
            await api.get<PaymentDetail>(
                `/orders/${encodeURIComponent(orderId)}/payment`,
            );

        return response.data;
    },

    async getInstructions(orderId: string) {
        const response =
            await api.get<PaymentInstructions>(
                `/orders/${encodeURIComponent(orderId)}/payment/instructions`,
            );

        return response.data;
    },
};