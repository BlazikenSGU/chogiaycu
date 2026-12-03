import {
    Body,
    Controller,
    Get,
    Param,
    ParseUUIDPipe,
    Patch,
    Query,
    UseGuards,
} from '@nestjs/common';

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
    OrderQueryService,
} from './order-query.service.js';

import {
    OrderLifecycleService,
} from './order-lifecycle.service.js';

import {
    QueryOrderDto,
} from './dto/query-order.dto.js';

import {
    UpdateOrderStatusDto,
} from './dto/update-order-status.dto.js';

@Controller('admin/orders')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminOrdersController {
    constructor(
        private readonly queryService: OrderQueryService,
        private readonly lifecycle: OrderLifecycleService,
    ) {}

    @Get()
    findAll(
        @Query() query: QueryOrderDto,
    ) {
        return this.queryService.findAll(
            query,
        );
    }

    @Get(':id')
    findOne(
        @Param('id', ParseUUIDPipe) id: string,
    ) {
        return this.queryService.findOne(id);
    }

    @Patch(':id/status')
    updateStatus(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: UpdateOrderStatusDto,
    ) {
        return this.lifecycle.updateStatus(
            id,
            dto.status,
        );
    }

    @Patch(':id/cancel')
    cancel(
        @Param('id', ParseUUIDPipe) id: string,
    ) {
        return this.lifecycle.cancelByAdmin(id);
    }
}