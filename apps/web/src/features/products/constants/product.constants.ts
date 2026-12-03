import {
    ProductStatus,
} from '../types/product.types';

export const statusLabels: Record<ProductStatus, string> = {
    DRAFT: 'Bản nháp',
    ACTIVE: 'Đang bán',
    SOLD_OUT: 'Hết hàng',
    HIDDEN: 'Đã ẩn',
};

export const statusClasses: Record<ProductStatus, string> = {
    DRAFT: 'bg-gray-100 text-gray-600',
    ACTIVE: 'bg-green-50 text-green-700',
    SOLD_OUT: 'bg-orange-50 text-orange-700',
    HIDDEN: 'bg-red-50 text-red-600',
};

export const formatPrice = (value: number) =>
    new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
        maximumFractionDigits: 0,
    }).format(value);