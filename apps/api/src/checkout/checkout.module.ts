import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { CheckoutController } from './checkout.controller.js';
import { CheckoutService } from './checkout.service.js';
import { CheckoutPricingService } from './checkout-pricing.service.js';

@Module({
    imports: [
        PrismaModule,
        AuthModule,
    ],

    controllers: [
        CheckoutController,
    ],

    providers: [
        CheckoutService,
        CheckoutPricingService,
    ],

    exports: [
        CheckoutService,
    ],
})
export class CheckoutModule {}