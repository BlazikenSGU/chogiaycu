import {
    Injectable,
    Logger,
} from '@nestjs/common';

import type {
    Prisma,
} from '../generated/prisma/client.js';

type ReservedItem = {
    productId: string | null;
    quantity: number;
};

@Injectable()
export class OrderInventoryService {
    private readonly logger =
        new Logger(OrderInventoryService.name);

    async restore(
        tx: Prisma.TransactionClient,
        items: ReservedItem[],
        promotionId: string | null,
    ): Promise<void> {
        for (const item of items) {
            if (!item.productId) {
                this.logger.warn(
                    'Bỏ qua hoàn kho: sản phẩm đã bị xóa',
                );

                continue;
            }

            const result =
                await tx.product.updateMany({
                    where: {
                        id: item.productId,
                    },

                    data: {
                        stock: {
                            increment: item.quantity,
                        },
                    },
                });

            if (result.count !== 1) {
                this.logger.warn(
                    `Không tìm thấy sản phẩm ${item.productId}`,
                );
            }
        }

        if (promotionId) {
            await tx.promotion.updateMany({
                where: {
                    id: promotionId,
                    usedCount: {
                        gt: 0,
                    },
                },

                data: {
                    usedCount: {
                        decrement: 1,
                    },
                },
            });
        }
    }
}