import api from '../../../lib/api';

import type {
  Cart,
  AddCartItemDto,
  UpdateCartItemDto,
} from '../types/cart.types';

export const cartApi = {
  async getCart() {
    const response =
      await api.get<Cart>('/cart');

    return response.data;
  },

  async addItem(data: AddCartItemDto) {
    const response = await api.post<Cart>(
      '/cart/items',
      data,
    );

    return response.data;
  },

  async updateItem(
    id: string,
    data: UpdateCartItemDto,
  ) {
    const response = await api.patch<Cart>(
      `/cart/items/${encodeURIComponent(id)}`,
      data,
    );

    return response.data;
  },

  async removeItem(id: string) {
    const response = await api.delete<Cart>(
      `/cart/items/${encodeURIComponent(id)}`,
    );

    return response.data;
  },

  async clearCart() {
    const response =
      await api.delete<Cart>('/cart');

    return response.data;
  },
};