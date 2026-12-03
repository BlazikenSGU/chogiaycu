export type PaymentMethod =
    | 'COD'
    | 'BANK_TRANSFER';

export type PromotionType =
    | 'PERCENTAGE'
    | 'FIXED_AMOUNT'
    | 'FREE_SHIPPING';

export interface Address {
    id: string;
    label: string;
    recipientName: string;
    phone: string;
    province: string;
    ward: string;
    addressLine: string;
    isDefault: boolean;
}

export type CreateAddressDto =
    Omit<Address, 'id'>;

export interface ShippingMethod {
    id: string;
    code: string;
    name: string;
    description?: string | null;
    fee: number;
    estimatedDays: string;
}

export interface Promotion {
    id: string;
    code: string;
    name: string;
    description?: string | null;
    type: PromotionType;
    value: number;
    minOrderAmount: number;
    maxDiscount?: number | null;
}

export interface CheckoutItem {
    id: string;
    productId: string;
    name: string;
    slug: string;
    imageUrl: string | null;
    size: string;
    conditionPercent: number | null;
    quantity: number;
    unitPrice: number;
    subtotal: number;
}

export interface CheckoutPricing {
    subtotal: number;
    shippingFee: number;
    discountAmount: number;
    totalAmount: number;
}

export interface CheckoutPreview
    extends CheckoutPricing {

    address: Omit<Address, 'isDefault'>;

    shipping: ShippingMethod;

    promotion: Pick<
        Promotion,
        'id' | 'code' | 'name' | 'type' | 'value'
    > | null;

    items: CheckoutItem[];
}

export interface CheckoutPreviewDto {
    cartItemIds: string[];
    addressId: string;
    shippingMethodId: string;
    promotionCode?: string;
}

export interface CreateOrderDto
    extends CheckoutPreviewDto {

    paymentMethod: PaymentMethod;
    idempotencyKey: string;
    expectedTotal: number;
    customerNote?: string;
}

export interface PaymentMethodOption {
    method: PaymentMethod;
    enabled: boolean;
    disabledReason: string | null;
}