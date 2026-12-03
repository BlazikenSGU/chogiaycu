import {
    ConflictException,
} from '@nestjs/common';

import {
    OrderStatus,
    PaymentStatus,
    PaymentMethod,
} from '../../generated/prisma/enums.js';

export class OrderStateMachine {
    private static readonly transitions:
        Record<OrderStatus, readonly OrderStatus[]> = {

        [OrderStatus.PENDING_PAYMENT]: [
            OrderStatus.CONFIRMED,
            OrderStatus.CANCELLED,
        ],

        [OrderStatus.CONFIRMED]: [
            OrderStatus.PROCESSING,
            OrderStatus.CANCELLED,
        ],

        [OrderStatus.PROCESSING]: [
            OrderStatus.SHIPPING,
            OrderStatus.CANCELLED,
        ],

        [OrderStatus.SHIPPING]: [
            OrderStatus.DELIVERED,
        ],

        [OrderStatus.DELIVERED]: [
            OrderStatus.COMPLETED,
        ],

        [OrderStatus.COMPLETED]: [],

        [OrderStatus.CANCELLED]: [],
    };

    static canTransition(
        current: OrderStatus,
        next: OrderStatus,
    ): boolean {
        return this.transitions[current].includes(next);
    }

    static assertTransition(
        current: OrderStatus,
        next: OrderStatus,
    ): void {
        if (!this.canTransition(current, next)) {
            throw new ConflictException(
                `Không thể chuyển trạng thái từ ${current} sang ${next}`,
            );
        }
    }

    static assertCanCancel(
        status: OrderStatus,
        paymentStatus: PaymentStatus,
        actor: 'CUSTOMER' | 'ADMIN' | 'SYSTEM',
    ): void {
        this.assertTransition(
            status,
            OrderStatus.CANCELLED,
        );

        if (paymentStatus !== PaymentStatus.PENDING) {
            throw new ConflictException(
                'Chỉ được hủy đơn có thanh toán đang chờ xử lý',
            );
        }

        if (
            actor === 'CUSTOMER' &&
            status === OrderStatus.PROCESSING
        ) {
            throw new ConflictException(
                'Đơn hàng đang được chuẩn bị, vui lòng liên hệ cửa hàng',
            );
        }

        if (
            actor === 'SYSTEM' &&
            status !== OrderStatus.PENDING_PAYMENT
        ) {
            throw new ConflictException(
                'Đơn hàng không thuộc diện tự động hủy',
            );
        }
    }

    static assertPaymentForTransition(
        next: OrderStatus,
        paymentMethod: PaymentMethod,
        paymentStatus: PaymentStatus,
    ): void {
        if (
            paymentMethod === PaymentMethod.BANK_TRANSFER &&
            paymentStatus !== PaymentStatus.PAID
        ) {
            throw new ConflictException(
                'Đơn chuyển khoản chưa được thanh toán',
            );
        }

        if (
            next === OrderStatus.COMPLETED &&
            paymentStatus !== PaymentStatus.PAID
        ) {
            throw new ConflictException(
                'Không thể hoàn tất đơn hàng chưa thanh toán',
            );
        }
    }
}