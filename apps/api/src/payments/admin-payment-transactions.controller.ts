
import {
    Body,
    Controller,
    Get,
    Post,
    Patch,
    Param,
    Query,
    Req,
    ParseUUIDPipe,
    UseGuards,
} from '@nestjs/common';

import type { Request } from 'express';

import {
    JwtAuthGuard,
} from '../auth/guards/jwt-auth.guard.js';

import {
    RolesGuard,
} from '../auth/guards/roles.guard.js';

import {
    Roles,
} from '../auth/decorators/roles.decorator.js';

import {
    UserRole,
} from '../generated/prisma/enums.js';

import {
    PaymentTransactionService,
} from './payment-transaction.service.js';

import {
    PaymentReconciliationService,
} from './payment-reconciliation.service.js';

import {
    CreatePaymentTransactionDto,
} from './dto/create-payment-transaction.dto.js';

import {
    QueryPaymentTransactionDto,
} from './dto/query-payment-transaction.dto.js';

import {
    ReconcilePaymentDto,
} from './dto/reconcile-payment.dto.js';

import {
    ResolveTransactionDto,
} from './dto/resolve-transaction.dto.js';

type AuthRequest = Request & {
    user: {
        id: string;
    };
};

@Controller('admin/payment-transactions')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminPaymentTransactionsController {
    constructor(
        private readonly transactions: PaymentTransactionService,
        private readonly reconciliation: PaymentReconciliationService,
    ) {}

    @Get()
    findAll(
        @Query() query: QueryPaymentTransactionDto,
    ) {
        return this.transactions.findAll(query);
    }

    @Get('summary')
    getSummary() {
        return this.transactions.getSummary();
    }

    @Get(':id')
    findById(
        @Param('id', ParseUUIDPipe) id: string,
    ) {
        return this.transactions.findById(id);
    }

    @Post()
    create(
        @Req() req: AuthRequest,
        @Body() dto: CreatePaymentTransactionDto,
    ) {
        return this.transactions.create(
            req.user.id,
            dto,
        );
    }

    @Patch(':id/reconcile')
    reconcile(
        @Req() req: AuthRequest,
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: ReconcilePaymentDto,
    ) {
        return this.reconciliation.reconcile(
            req.user.id,
            id,
            dto,
        );
    }

    @Patch(':id/resolve')
    resolve(
        @Req() req: AuthRequest,
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: ResolveTransactionDto,
    ) {
        return this.transactions.resolve(
            req.user.id,
            id,
            dto,
        );
    }
}
