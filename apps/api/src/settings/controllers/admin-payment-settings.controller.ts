import {
    Body,
    Controller,
    Get,
    Patch,
    Req,
    UseGuards,
} from '@nestjs/common';

import type { Request } from 'express';

import {
    JwtAuthGuard,
} from '../../auth/guards/jwt-auth.guard.js';

import {
    RolesGuard,
} from '../../auth/guards/roles.guard.js';

import {
    Roles,
} from '../../auth/decorators/roles.decorator.js';

import {
    UserRole,
} from '../../generated/prisma/enums.js';

import {
    PaymentSettingsService,
} from '../services/payment-settings.service.js';

import {
    UpdatePaymentSettingsDto,
} from '../dto/update-payment-settings.dto.js';

type AuthRequest = Request & {
    user: {
        id: string;
    };
};

@Controller('admin/settings/payment')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminPaymentSettingsController {
    constructor(
        private readonly settings: PaymentSettingsService,
    ) {}

    @Get()
    getSettings() {
        return this.settings.getSettings();
    }

    @Patch()
    update(
        @Req() req: AuthRequest,
        @Body() dto: UpdatePaymentSettingsDto,
    ) {
        return this.settings.update(
            req.user.id,
            dto,
        );
    }
}