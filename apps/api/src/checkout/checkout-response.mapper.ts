import type {
    CheckoutService,
} from './checkout.service.js';

type CheckoutPreviewResult = Awaited<
    ReturnType<CheckoutService['preview']>
>;

export class CheckoutResponseMapper {
    static toResponse(
        preview: CheckoutPreviewResult,
    ) {
        return {
            address: {
                id: preview.address.id,
                label: preview.address.label,
                recipientName:
                    preview.address.recipientName,
                phone: preview.address.phone,
                province: preview.address.province,
                ward: preview.address.ward,
                addressLine: preview.address.addressLine,
            },

            shipping: {
                id: preview.shipping.id,
                code: preview.shipping.code,
                name: preview.shipping.name,
                fee: preview.shipping.fee,
                estimatedDays:
                    preview.shipping.estimatedDays,
            },

            promotion: preview.promotion
                ? {
                    id: preview.promotion.id,
                    code: preview.promotion.code,
                    name: preview.promotion.name,
                    type: preview.promotion.type,
                    value: preview.promotion.value,
                }
                : null,

            items: preview.items.map((item) => ({
                id: item.id,
                productId: item.productId,
                name: item.product.name,
                slug: item.product.slug,
                imageUrl:
                    item.product.images[0]?.url ?? null,
                size: item.product.size,
                conditionPercent:
                    item.product.conditionPercent,
                quantity: item.quantity,
                unitPrice: item.product.price,
                subtotal:
                    item.product.price * item.quantity,
            })),

            subtotal: preview.subtotal,
            shippingFee: preview.shippingFee,
            discountAmount: preview.discountAmount,
            totalAmount: preview.totalAmount,
        };
    }
}