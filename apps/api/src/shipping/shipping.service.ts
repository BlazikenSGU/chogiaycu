import { Injectable } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class ShippingService {
    constructor(
        private readonly prisma: PrismaService,
    ) {}

    async findAll() {
        return this.prisma.shippingMethod.findMany({
            where: {
                isActive: true,
            },
            select: {
                id: true,
                code: true,
                name: true,
                description: true,
                fee: true,
                estimatedDays: true,
            },
            orderBy: [
                { sortOrder: 'asc' },
                { fee: 'asc' },
            ],
        });
    }
}