import { Module } from '@nestjs/common';

import {
    PrismaModule,
} from '../prisma/prisma.module.js';

import {
    AuthModule,
} from '../auth/auth.module.js';

import {
    CheckoutModule,
} from '../checkout/checkout.module.js';

import {
    OrdersController,
} from './orders.controller.js';

import {
    AdminOrdersController,
} from './admin-orders.controller.js';

import {
    OrdersService,
} from './orders.service.js';

import {
    OrderQueryService,
} from './order-query.service.js';

import {
    OrderLifecycleService,
} from './order-lifecycle.service.js';

import {
    OrderInventoryService,
} from './order-inventory.service.js';

import {
    OrderExpirationJob,
} from './jobs/order-expiration.job.js';
import {
    SettingsModule,
} from '../settings/settings.module.js';

@Module({
    imports: [
        PrismaModule,
        AuthModule,
        CheckoutModule,
        SettingsModule,
    ],

    controllers: [
        OrdersController,
        AdminOrdersController,
    ],

    providers: [
        OrdersService,
        OrderQueryService,
        OrderLifecycleService,
        OrderInventoryService,
        OrderExpirationJob,
    ],

    exports: [
        OrdersService,
        OrderQueryService,
        OrderLifecycleService,
    ],
})
export class OrdersModule {}