import { Injectable } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class PromotionsService {
    constructor(
        private readonly prisma: PrismaService,
    ) {}

    async findAvailable() {
        const now = new Date();

        const promotions =
            await this.prisma.promotion.findMany({
                where: {
                    isActive: true,
                    startsAt: {
                        lte: now,
                    },
                    endsAt: {
                        gt: now,
                    },
                },
                select: {
                    id: true,
                    code: true,
                    name: true,
                    description: true,
                    type: true,
                    value: true,
                    minOrderAmount: true,
                    maxDiscount: true,
                    usageLimit: true,
                    usedCount: true,
                    endsAt: true,
                },
                orderBy: [
                    { endsAt: 'asc' },
                    { code: 'asc' },
                ],
            });

        return promotions
            .filter(
                (promotion) =>
                    promotion.usageLimit === null ||
                    promotion.usedCount < promotion.usageLimit,
            )
            .map((promotion) => ({
                id: promotion.id,
                code: promotion.code,
                name: promotion.name,
                description: promotion.description,
                type: promotion.type,
                value: promotion.value,
                minOrderAmount: promotion.minOrderAmount,
                maxDiscount: promotion.maxDiscount,
                endsAt: promotion.endsAt,
            }));
    }
}