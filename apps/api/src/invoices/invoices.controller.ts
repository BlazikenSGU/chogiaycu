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
    InvoicesService,
} from './invoices.service.js';

type AuthRequest = Request & {
    user: {
        id: string;
    };
};

@Controller('orders/:orderId/invoice')
@UseGuards(JwtAuthGuard)
export class InvoicesController {
    constructor(
        private readonly invoicesService: InvoicesService,
    ) {}

    @Get()
    findByOrder(
        @Req() req: AuthRequest,

        @Param('orderId', ParseUUIDPipe)
        orderId: string,
    ) {
        return this.invoicesService.findByOrder(
            req.user.id,
            orderId,
        );
    }
}