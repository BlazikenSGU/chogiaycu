import api from '../../../lib/api';

import type {
    PaymentSettings,
    UpdatePaymentSettingsDto,
} from '../types/settings.types';

export const settingsApi = {
    async getPaymentSettings() {
        const response =
            await api.get<PaymentSettings>(
                '/admin/settings/payment',
            );

        return response.data;
    },

    async updatePaymentSettings(
        data: UpdatePaymentSettingsDto,
    ) {
        const response =
            await api.patch<PaymentSettings>(
                '/admin/settings/payment',
                data,
            );

        return response.data;
    },
};