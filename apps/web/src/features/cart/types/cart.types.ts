import type {
  Product,
} from '../../products/types/product.types';

export interface CartItem {
  id: string;
  cartId: string;
  productId: string;
  quantity: number;
  product: Product;
  available: boolean;
  subtotal: number;
  createdAt: string;
  updatedAt: string;
}

export interface Cart {
  id: string | null;
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
}

export interface AddCartItemDto {
  productId: string;
  quantity: number;
}

export interface UpdateCartItemDto {
  quantity: number;
}