import {
    Controller,
    Get,
    UseGuards,
} from '@nestjs/common';

import {
    JwtAuthGuard,
} from '../../auth/guards/jwt-auth.guard.js';

import {
    PaymentSettingsService,
} from '../services/payment-settings.service.js';

@Controller('payment-methods')
@UseGuards(JwtAuthGuard)
export class PaymentMethodsController {
    constructor(
        private readonly settings: PaymentSettingsService,
    ) {}

    @Get()
    getMethods() {
        return this.settings.getAvailableMethods();
    }
}