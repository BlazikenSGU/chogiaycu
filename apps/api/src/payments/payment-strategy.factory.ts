import {
    Injectable,
    BadRequestException,
} from '@nestjs/common';

import {
    PaymentMethod,
} from '../generated/prisma/enums.js';

import {
    CodPaymentStrategy,
} from './strategies/cod-payment.strategy.js';

import {
    BankTransferPaymentStrategy,
} from './strategies/bank-transfer-payment.strategy.js';

import type {
    PaymentStrategy,
} from './strategies/payment-strategy.interface.js';

@Injectable()
export class PaymentStrategyFactory {
    private readonly strategies:
        Map<PaymentMethod, PaymentStrategy>;

    constructor(
        cod: CodPaymentStrategy,
        bankTransfer: BankTransferPaymentStrategy,
    ) {
        this.strategies = new Map<
            PaymentMethod,
            PaymentStrategy
        >([
            [PaymentMethod.COD, cod],
            [
                PaymentMethod.BANK_TRANSFER,
                bankTransfer,
            ],
        ]);
    }

    getStrategy(
        method: PaymentMethod,
    ): PaymentStrategy {
        const strategy =
            this.strategies.get(method);

        if (!strategy) {
            throw new BadRequestException(
                'Phương thức thanh toán không được hỗ trợ',
            );
        }

        return strategy;
    }
}