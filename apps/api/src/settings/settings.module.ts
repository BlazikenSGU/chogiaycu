import { Module } from '@nestjs/common';

import {
    PrismaModule,
} from '../prisma/prisma.module.js';

import {
    AuthModule,
} from '../auth/auth.module.js';

import {
    AdminPaymentSettingsController,
} from './controllers/admin-payment-settings.controller.js';

import {
    PaymentMethodsController,
} from './controllers/payment-methods.controller.js';

import {
    PaymentSettingsService,
} from './services/payment-settings.service.js';

@Module({
    imports: [
        PrismaModule,
        AuthModule,
    ],

    controllers: [
        AdminPaymentSettingsController,
        PaymentMethodsController,
    ],

    providers: [
        PaymentSettingsService,
    ],

    exports: [
        PaymentSettingsService,
    ],
})
export class SettingsModule {}