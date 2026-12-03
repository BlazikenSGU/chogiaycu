import {
    Injectable,
    Logger,
} from '@nestjs/common';

import {
    Cron,
    CronExpression,
} from '@nestjs/schedule';

import {
    ConfigService,
} from '@nestjs/config';

import {
    OrderStatus,
    PaymentMethod,
    PaymentStatus,
} from '../../generated/prisma/enums.js';

import {
    PrismaService,
} from '../../prisma/prisma.service.js';

import {
    OrderLifecycleService,
} from '../order-lifecycle.service.js';

@Injectable()
export class OrderExpirationJob {
    private readonly logger =
        new Logger(OrderExpirationJob.name);

    private running = false;

    constructor(
        private readonly prisma: PrismaService,
        private readonly lifecycle: OrderLifecycleService,
        private readonly config: ConfigService,
    ) {}

    @Cron(CronExpression.EVERY_MINUTE, {
        name: 'order-expiration',
    })
    async handleExpiredOrders() {
        const enabled =
            this.config.get<string>(
                'ORDER_EXPIRATION_ENABLED',
                'true',
            ) === 'true';

        if (!enabled || this.running) {
            return;
        }

        this.running = true;

        try {
            const expiredOrders =
                await this.prisma.order.findMany({
                    where: {
                        status:
                            OrderStatus.PENDING_PAYMENT,

                        expiresAt: {
                            lte: new Date(),
                        },

                        payment: {
                            is: {
                                method:
                                    PaymentMethod.BANK_TRANSFER,

                                status:
                                    PaymentStatus.PENDING,
                            },
                        },
                    },

                    select: {
                        id: true,
                        orderNumber: true,
                    },

                    orderBy: [
                        { expiresAt: 'asc' },
                        { id: 'asc' },
                    ],

                    take: 20,
                });

            if (expiredOrders.length === 0) {
                return;
            }

            this.logger.log(
                `Phát hiện ${expiredOrders.length} đơn hết hạn`,
            );

            for (const order of expiredOrders) {
                try {
                    const result =
                        await this.lifecycle.expire(
                            order.id,
                        );

                    if (result) {
                        this.logger.log(
                            `Đã xử lý đơn hết hạn ${order.orderNumber}`,
                        );
                    }
                } catch (error) {
                    this.logger.error(
                        `Không thể xử lý đơn ${order.orderNumber}`,
                        error instanceof Error
                            ? error.stack
                            : String(error),
                    );
                }
            }
        } catch (error) {
            this.logger.error(
                'Order expiration job failed',
                error instanceof Error
                    ? error.stack
                    : String(error),
            );
        } finally {
            this.running = false;
        }
    }
}