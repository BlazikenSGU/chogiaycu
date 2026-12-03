import {
    Injectable,
    NotFoundException,
    ConflictException,
} from '@nestjs/common';

import {
    Prisma,
    OrderStatus,
} from '../generated/prisma/client.js';

import {
    PrismaService,
} from '../prisma/prisma.service.js';

import {
    CreateReviewDto,
} from './dto/create-review.dto.js';

@Injectable()
export class ReviewsService {
    constructor(
        private readonly prisma: PrismaService,
    ) {}

    async create(
        userId: string,
        dto: CreateReviewDto,
    ) {
        try {
            return await this.prisma.$transaction(
                async tx => {
                    const item =
                        await tx.orderItem.findFirst({
                            where: {
                                id: dto.orderItemId,
                                order: {
                                    userId,
                                    status: OrderStatus.COMPLETED,
                                },
                            },
                            include: {
                                review: true,
                            },
                        });

                    if (!item) {
                        throw new NotFoundException(
                            'Không tìm thấy sản phẩm đủ điều kiện đánh giá',
                        );
                    }

                    if (item.review) {
                        throw new ConflictException(
                            'Sản phẩm đã được đánh giá',
                        );
                    }

                    return tx.productReview.create({
                        data: {
                            orderItemId: item.id,
                            userId,
                            productId: item.productId,
                            rating: dto.rating,
                            comment:
                                dto.comment?.trim() || null,
                        },
                        select: {
                            id: true,
                            rating: true,
                            comment: true,
                            createdAt: true,
                        },
                    });
                },
            );
        } catch (error) {
            if (
                error instanceof
                    Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2002'
            ) {
                throw new ConflictException(
                    'Sản phẩm đã được đánh giá',
                );
            }

            throw error;
        }
    }

    async findByProduct(
        productId: string,
        page = 1,
        limit = 10,
    ) {
        const where = {
            productId,
            isVisible: true,
        };

        const [items, total, aggregate] =
            await this.prisma.$transaction([
                this.prisma.productReview.findMany({
                    where,
                    skip: (page - 1) * limit,
                    take: limit,
                    orderBy: [
                        { createdAt: 'desc' },
                        { id: 'desc' },
                    ],
                    select: {
                        id: true,
                        rating: true,
                        comment: true,
                        imageUrls: true,
                        createdAt: true,
                        user: {
                            select: {
                                name: true,
                            },
                        },
                    },
                }),

                this.prisma.productReview.count({
                    where,
                }),

                this.prisma.productReview.aggregate({
                    where,
                    _avg: {
                        rating: true,
                    },
                }),
            ]);

        return {
            items: items.map(item => ({
                ...item,
                verifiedPurchase: true,
            })),

            averageRating:
                aggregate._avg.rating ?? 0,

            meta: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
}