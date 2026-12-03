import api from '../../../lib/api';

import type {
    Address,
    CreateAddressDto,
    ShippingMethod,
    Promotion,
    CheckoutPreview,
    CheckoutPreviewDto,
    PaymentMethodOption
} from '../types/checkout.types';

export const checkoutApi = {
    async getAddresses() {
        const response =
            await api.get<Address[]>('/addresses');

        return response.data;
    },

    async createAddress(data: CreateAddressDto) {
        const response =
            await api.post<Address>(
                '/addresses',
                data,
            );

        return response.data;
    },

    async updateAddress(
        id: string,
        data: Partial<Omit<CreateAddressDto, 'isDefault'>>,
    ) {
        const response =
            await api.patch<Address>(
                `/addresses/${encodeURIComponent(id)}`,
                data,
            );

        return response.data;
    },

    async setDefaultAddress(id: string) {
        const response =
            await api.patch<Address>(
                `/addresses/${encodeURIComponent(id)}/default`,
            );

        return response.data;
    },

    async deleteAddress(id: string) {
        await api.delete(
            `/addresses/${encodeURIComponent(id)}`,
        );
    },

    async getShippingMethods() {
        const response =
            await api.get<ShippingMethod[]>(
                '/shipping/methods',
            );

        return response.data;
    },

    async getPromotions() {
        const response =
            await api.get<Promotion[]>(
                '/promotions/available',
            );

        return response.data;
    },

    async preview(data: CheckoutPreviewDto) {
        const response =
            await api.post<CheckoutPreview>(
                '/checkout/preview',
                data,
            );

        return response.data;
    },

    async getPaymentMethods() {
        const response =
            await api.get<PaymentMethodOption[]>(
                '/payment-methods',
            );

        return response.data;
    },
};