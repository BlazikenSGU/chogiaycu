import {
    OrderStatus,
} from '../../generated/prisma/enums.js';

export const ORDER_STATUS_GROUPS = {
    ONGOING: [
        OrderStatus.PENDING_PAYMENT,
        OrderStatus.CONFIRMED,
        OrderStatus.PROCESSING,
        OrderStatus.SHIPPING,
        OrderStatus.DELIVERED,
    ],

    COMPLETED: [
        OrderStatus.COMPLETED,
    ],

    CANCELLED: [
        OrderStatus.CANCELLED,
    ],
} satisfies Record<string, OrderStatus[]>;