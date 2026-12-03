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
    InvoicesController,
} from './invoices.controller.js';

import {
    InvoicesService,
} from './invoices.service.js';

@Module({
    imports: [
        PrismaModule,
        AuthModule,
    ],

    controllers: [
        InvoicesController,
    ],

    providers: [
        InvoicesService,
    ],

    exports: [
        InvoicesService,
    ],
})
export class InvoicesModule {}