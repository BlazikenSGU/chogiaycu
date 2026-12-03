import {
    Body,
    Controller,
    Get,
    Post,
    Param,
    Query,
    Req,
    ParseUUIDPipe,
    UseGuards,
    BadRequestException,
} from '@nestjs/common';

import type { Request } from 'express';

import {
    JwtAuthGuard,
} from '../auth/guards/jwt-auth.guard.js';

import {
    ReviewsService,
} from './reviews.service.js';

import {
    CreateReviewDto,
} from './dto/create-review.dto.js';

type AuthRequest = Request & {
    user: {
        id: string;
    };
};

@Controller('reviews')
export class ReviewsController {
    constructor(
        private readonly reviews: ReviewsService,
    ) {}

    @Post()
    @UseGuards(JwtAuthGuard)
    create(
        @Req() req: AuthRequest,
        @Body() dto: CreateReviewDto,
    ) {
        return this.reviews.create(
            req.user.id,
            dto,
        );
    }

    @Get('products/:productId')
    findByProduct(
        @Param('productId', ParseUUIDPipe)
        productId: string,

        @Query('page') page = '1',
        @Query('limit') limit = '10',
    ) {
        const p = Number(page);
        const l = Number(limit);

        if (
            !Number.isSafeInteger(p) ||
            p < 1 ||
            p > 100000 ||
            !Number.isSafeInteger(l) ||
            l < 1 ||
            l > 50
        ) {
            throw new BadRequestException(
                'Phân trang không hợp lệ',
            );
        }

        return this.reviews.findByProduct(
            productId,
            p,
            l,
        );
    }
}