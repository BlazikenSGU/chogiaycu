import {
    Module,
} from '@nestjs/common';

import {
    PrismaModule,
} from '../prisma/prisma.module.js';

import {
    AuthModule,
} from '../auth/auth.module.js';

import {
    InvoicesModule,
} from '../invoices/invoices.module.js';

import {
    PaymentsController,
} from './payments.controller.js';

import {
    AdminPaymentsController,
} from './admin-payments.controller.js';

import {
    PaymentsService,
} from './payments.service.js';

import {
    PaymentStrategyFactory,
} from './payment-strategy.factory.js';

import {
    CodPaymentStrategy,
} from './strategies/cod-payment.strategy.js';

import {
    BankTransferPaymentStrategy,
} from './strategies/bank-transfer-payment.strategy.js';

import {
    PaymentQueryService,
} from './payment-query.service.js';

import {
    PaymentTransactionService,
} from './payment-transaction.service.js';

import {
    PaymentReconciliationService,
} from './payment-reconciliation.service.js';

import {
    AdminPaymentTransactionsController,
} from './admin-payment-transactions.controller.js';

@Module({
    imports: [
        PrismaModule,
        AuthModule,
        InvoicesModule,
    ],

    controllers: [
        PaymentsController,
        AdminPaymentsController,
        AdminPaymentTransactionsController,
    ],

    providers: [
        PaymentsService,
        PaymentQueryService,
        PaymentTransactionService,
        PaymentReconciliationService,
        PaymentStrategyFactory,
        CodPaymentStrategy,
        BankTransferPaymentStrategy,
    ],

    exports: [
        PaymentsService,
    ],
})
export class PaymentsModule { }