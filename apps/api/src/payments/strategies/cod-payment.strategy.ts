import {
    Injectable,
    ConflictException,
} from '@nestjs/common';

import {
    OrderStatus,
    PaymentMethod,
    PaymentStatus,
} from '../../generated/prisma/enums.js';

import type {
    PaymentStrategy,
    PaymentContext,
    PaymentInstructions,
} from './payment-strategy.interface.js';

@Injectable()
export class CodPaymentStrategy
    implements PaymentStrategy {

    readonly method = PaymentMethod.COD;

    getInstructions(
        context: PaymentContext,
    ): PaymentInstructions {
        return {
            method: this.method,
            message:
                `Thanh toán ${context.amount.toLocaleString('vi-VN')}đ khi nhận hàng`,
        };
    }

    validateConfirmation(
        context: PaymentContext,
    ): void {
        if (
            context.paymentStatus !==
            PaymentStatus.PENDING
        ) {
            throw new ConflictException(
                'Thanh toán không ở trạng thái chờ xử lý',
            );
        }

        if (
            context.orderStatus !==
            OrderStatus.DELIVERED
        ) {
            throw new ConflictException(
                'Chỉ xác nhận thu tiền COD sau khi giao hàng',
            );
        }
    }

    getNextOrderStatus(
        context: PaymentContext,
    ): OrderStatus {
        return context.orderStatus;
    }
}