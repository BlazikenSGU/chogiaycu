import {
    Controller,
    Get,
    UseGuards,
} from '@nestjs/common';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

import { PromotionsService } from './promotions.service.js';

@Controller('promotions')
@UseGuards(JwtAuthGuard)
export class PromotionsController {
    constructor(
        private readonly promotionsService: PromotionsService,
    ) {}

    @Get('available')
    findAvailable() {
        return this.promotionsService.findAvailable();
    }
}