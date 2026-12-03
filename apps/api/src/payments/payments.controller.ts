import {
    Controller,
    Get,
    Param,
    ParseUUIDPipe,
    Req,
    UseGuards,
} from '@nestjs/common';

import type {
    Request,
} from 'express';

import {
    JwtAuthGuard,
} from '../auth/guards/jwt-auth.guard.js';

import {
    PaymentsService,
} from './payments.service.js';

type AuthRequest = Request & {
    user: {
        id: string;
    };
};

@Controller('orders/:orderId/payment')
@UseGuards(JwtAuthGuard)
export class PaymentsController {
    constructor(
        private readonly paymentsService: PaymentsService,
    ) {}

    @Get()
    findByOrder(
        @Req() req: AuthRequest,

        @Param('orderId', ParseUUIDPipe)
        orderId: string,
    ) {
        return this.paymentsService.findByOrder(
            req.user.id,
            orderId,
        );
    }

    @Get('instructions')
    getInstructions(
        @Req() req: AuthRequest,

        @Param('orderId', ParseUUIDPipe)
        orderId: string,
    ) {
        return this.paymentsService.getInstructions(
            req.user.id,
            orderId,
        );
    }
}