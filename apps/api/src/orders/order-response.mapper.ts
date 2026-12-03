import type {
    Prisma,
} from '../generated/prisma/client.js';

export const orderInclude = {
    items: {
        include: {
            review: {
                select: {
                    id: true,
                    rating: true,
                    comment: true,
                    isVisible: true,
                    createdAt: true,
                },
            },
        },
    },

    payment: true,
    invoice: true,

    histories: {
        orderBy: [
            { createdAt: 'desc' },
            { id: 'desc' },
        ],
    },
} satisfies Prisma.OrderInclude;

type OrderWithRelations =
    Prisma.OrderGetPayload<{
        include: typeof orderInclude;
    }>;

export class OrderResponseMapper {
    static toResponse(order: OrderWithRelations) {
        return {
            id: order.id,
            orderNumber: order.orderNumber,
            status: order.status,

            subtotal: order.subtotal,
            shippingFee: order.shippingFee,
            discountAmount: order.discountAmount,
            totalAmount: order.totalAmount,

            recipient: {
                name: order.recipientName,
                phone: order.recipientPhone,
                province: order.province,
                ward: order.ward,
                addressLine: order.addressLine,
            },

            shipping: {
                id: order.shippingMethodId,
                name: order.shippingMethodName,
            },

            promotionCode: order.promotionCode,
            customerNote: order.customerNote,

            items: order.items.map((item) => ({
                id: item.id,
                productId: item.productId,
                productName: item.productName,
                productSlug: item.productSlug,
                productImageUrl: item.productImageUrl,
                size: item.size,
                conditionPercent: item.conditionPercent,
                unitPrice: item.unitPrice,
                quantity: item.quantity,
                subtotal: item.subtotal,
                review: item.review,
            })),

            payment: order.payment
                ? {
                    id: order.payment.id,
                    paymentNumber:
                        order.payment.paymentNumber,
                    method: order.payment.method,
                    status: order.payment.status,
                    amount: order.payment.amount,
                    paidAt: order.payment.paidAt,
                }
                : null,

            invoice: order.invoice
                ? {
                    id: order.invoice.id,
                    invoiceNumber:
                        order.invoice.invoiceNumber,
                    totalAmount:
                        order.invoice.totalAmount,
                    issuedAt:
                        order.invoice.issuedAt,
                }
                : null,

            expiresAt: order.expiresAt,
            cancelledAt: order.cancelledAt,
            completedAt: order.completedAt,
            createdAt: order.createdAt,
            updatedAt: order.updatedAt,

            histories: order.histories.map(history => ({
                id: history.id,
                event: history.event,
                fromStatus: history.fromStatus,
                toStatus: history.toStatus,
                description: history.description,
                createdAt: history.createdAt,
            })),
        };
    }
}