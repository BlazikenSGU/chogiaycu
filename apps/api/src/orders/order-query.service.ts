import {
    Injectable,
    NotFoundException,
} from '@nestjs/common';

import {
    Prisma,
} from '../generated/prisma/client.js';

import {
    PrismaService,
} from '../prisma/prisma.service.js';

import {
    QueryOrderDto,
} from './dto/query-order.dto.js';

import {
    orderInclude,
    OrderResponseMapper,
} from './order-response.mapper.js';
import {
    ORDER_STATUS_GROUPS,
} from './domain/order-status-group.js';

@Injectable()
export class OrderQueryService {
    constructor(
        private readonly prisma: PrismaService,
    ) { }

    async findAll(
        query: QueryOrderDto,
        userId?: string,
    ) {
        const page = query.page ?? 1;
        const limit = query.limit ?? 10;
        const skip = (page - 1) * limit;

        const search = query.search?.trim();

        const where: Prisma.OrderWhereInput = {
            ...(userId !== undefined && {
                userId,
            }),

            ...(query.group
                ? {
                    status: {
                        in: ORDER_STATUS_GROUPS[query.group],
                    },
                }
                : query.status
                    ? {
                        status: query.status,
                    }
                    : {}),

            ...(search && {
                OR: [
                    {
                        orderNumber: {
                            contains: search,
                            mode: 'insensitive',
                        },
                    },
                    {
                        recipientName: {
                            contains: search,
                            mode: 'insensitive',
                        },
                    },
                    {
                        recipientPhone: {
                            contains: search,
                        },
                    },
                ],
            }),
        };

        const [orders, total] =
            await this.prisma.$transaction([
                this.prisma.order.findMany({
                    where,
                    skip,
                    take: limit,
                    include: orderInclude,
                    orderBy: [
                        { createdAt: 'desc' },
                        { id: 'desc' },
                    ],
                }),

                this.prisma.order.count({
                    where,
                }),
            ]);

        return {
            items: orders.map(
                OrderResponseMapper.toResponse,
            ),

            meta: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    async findOne(
        orderId: string,
        userId?: string,
    ) {
        const order =
            await this.prisma.order.findFirst({
                where: {
                    id: orderId,

                    ...(userId !== undefined && {
                        userId,
                    }),
                },

                include: orderInclude,
            });

        if (!order) {
            throw new NotFoundException(
                'Không tìm thấy đơn hàng',
            );
        }

        return OrderResponseMapper.toResponse(
            order,
        );
    }
}