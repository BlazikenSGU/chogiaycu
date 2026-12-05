import {
    Body,
    Controller,
    Param,
    ParseUUIDPipe,
    Patch,
    Req,
    UseGuards,
    Get,
    Query,
} from '@nestjs/common';

import type {
    Request,
} from 'express';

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
    PaymentsService,
} from './payments.service.js';

import {
    ConfirmPaymentDto,
} from './dto/confirm-payment.dto.js';

import {
    PaymentQueryService,
} from './payment-query.service.js';

import {
    QueryPaymentDto,
} from './dto/query-payment.dto.js';

type AuthRequest = Request & {
    user: {
        id: string;
    };
};

@Controller('admin/payments')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminPaymentsController {
    constructor(
        private readonly paymentsService: PaymentsService,
        private readonly paymentQueryService: PaymentQueryService,
    ) { }

    @Get()
    findAll(
        @Query() query: QueryPaymentDto,
    ) {
        return this.paymentQueryService.findAll(query);
    }

    @Get('summary')
    getSummary() {
        return this.paymentQueryService.getSummary();
    }

    @Get(':id')
    findById(
        @Param('id', ParseUUIDPipe) id: string,
    ) {
        return this.paymentQueryService.findById(id);
    }

    @Patch(':id/confirm')
    confirm(
        @Req() req: AuthRequest,

        @Param('id', ParseUUIDPipe)
        id: string,

        @Body() dto: ConfirmPaymentDto,
    ) {
        return this.paymentsService.confirm(
            req.user.id,
            id,
            dto,
        );
    }
}