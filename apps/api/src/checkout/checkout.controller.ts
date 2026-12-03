import {
    Body,
    Controller,
    HttpCode,
    HttpStatus,
    Post,
    Req,
    UseGuards,
} from '@nestjs/common';

import type { Request } from 'express';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

import { CheckoutService } from './checkout.service.js';

import {
    CheckoutPreviewDto,
} from './dto/checkout-preview.dto.js';

import {
    CheckoutResponseMapper,
} from './checkout-response.mapper.js';

type AuthRequest = Request & {
    user: {
        id: string;
    };
};

@Controller('checkout')
@UseGuards(JwtAuthGuard)
export class CheckoutController {
    constructor(
        private readonly checkoutService: CheckoutService,
    ) {}

    @Post('preview')
    @HttpCode(HttpStatus.OK)
    async preview(
        @Req() req: AuthRequest,
        @Body() dto: CheckoutPreviewDto,
    ) {
        const result =
            await this.checkoutService.preview(
                req.user.id,
                dto,
            );

        return CheckoutResponseMapper.toResponse(
            result,
        );
    }
}