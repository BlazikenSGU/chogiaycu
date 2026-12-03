import {
    Body,
    Controller,
    Get,
    Param,
    ParseUUIDPipe,
    Patch,
    Post,
    Query,
    Req,
    UseGuards,
} from '@nestjs/common';

import type { Request } from 'express';

import {
    JwtAuthGuard,
} from '../auth/guards/jwt-auth.guard.js';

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
    OrderResponseMapper,
} from './order-response.mapper.js';

import {
    CreateOrderDto,
} from './dto/create-order.dto.js';

import {
    QueryOrderDto,
} from './dto/query-order.dto.js';

type AuthRequest = Request & {
    user: {
        id: string;
    };
};

@Controller('orders')
@UseGuards(JwtAuthGuard)
export class OrdersController {
    constructor(
        private readonly ordersService: OrdersService,
        private readonly queryService: OrderQueryService,
        private readonly lifecycle: OrderLifecycleService,
    ) {}

    @Post()
    async create(
        @Req() req: AuthRequest,
        @Body() dto: CreateOrderDto,
    ) {
        const order =
            await this.ordersService.createOrder(
                req.user.id,
                dto,
            );

        return OrderResponseMapper.toResponse(
            order,
        );
    }

    @Get()
    findAll(
        @Req() req: AuthRequest,
        @Query() query: QueryOrderDto,
    ) {
        return this.queryService.findAll(
            query,
            req.user.id,
        );
    }

    @Get(':id')
    findOne(
        @Req() req: AuthRequest,
        @Param('id', ParseUUIDPipe) id: string,
    ) {
        return this.queryService.findOne(
            id,
            req.user.id,
        );
    }

    @Patch(':id/cancel')
    cancel(
        @Req() req: AuthRequest,
        @Param('id', ParseUUIDPipe) id: string,
    ) {
        return this.lifecycle.cancelByCustomer(
            req.user.id,
            id,
        );
    }
}