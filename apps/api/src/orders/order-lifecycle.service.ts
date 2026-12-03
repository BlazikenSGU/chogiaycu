import {
    Injectable,
    NotFoundException,
    ConflictException,
} from '@nestjs/common';

import {
    Prisma,
    OrderStatus,
    PaymentStatus,
    PaymentMethod,
} from '../generated/prisma/client.js';

import {
    PrismaService,
} from '../prisma/prisma.service.js';

import {
    OrderInventoryService,
} from './order-inventory.service.js';

import {
    OrderStateMachine,
} from './domain/order-state.machine.js';

import {
    orderInclude,
    OrderResponseMapper,
} from './order-response.mapper.js';
import {
    OrderHistoryWriter,
} from './domain/order-history.writer.js';

type CancelActor =
    | 'CUSTOMER'
    | 'ADMIN'
    | 'SYSTEM';

@Injectable()
export class OrderLifecycleService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly inventory: OrderInventoryService,
    ) { }

    private async transaction<T>(
        callback: (
            tx: Prisma.TransactionClient,
        ) => Promise<T>,
    ): Promise<T> {
        for (let attempt = 0; attempt < 3; attempt++) {
            try {
                return await this.prisma.$transaction(
                    callback,
                    {
                        isolationLevel:
                            Prisma.TransactionIsolationLevel.Serializable,
                    },
                );
            } catch (error) {
                const retryable =
                    error instanceof
                    Prisma.PrismaClientKnownRequestError &&
                    error.code === 'P2034';

                if (!retryable) {
                    throw error;
                }
            }
        }

        throw new ConflictException(
            'Đơn hàng vừa thay đổi, vui lòng thử lại',
        );
    }

    async cancelByCustomer(
        userId: string,
        orderId: string,
    ) {
        return this.cancel(
            orderId,
            'CUSTOMER',
            userId,
        );
    }

    async cancelByAdmin(
        orderId: string,
        adminId: string,
    ) {
        return this.cancel(
            orderId,
            'ADMIN',
            adminId
        );
    }

    async expire(
        orderId: string,
    ) {
        return this.cancel(
            orderId,
            'SYSTEM',
        );
    }

    private async cancel(
        orderId: string,
        actor: CancelActor,
        userId?: string,
    ) {
        return this.transaction(async (tx) => {
            const order = await tx.order.findFirst({
                where: {
                    id: orderId,

                    ...(actor === 'CUSTOMER' && {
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

            // Idempotency: đơn đã hủy thì không hoàn kho lần nữa.
            if (order.status === OrderStatus.CANCELLED) {
                return OrderResponseMapper.toResponse(
                    order,
                );
            }

            if (!order.payment) {
                throw new ConflictException(
                    'Không tìm thấy thông tin thanh toán',
                );
            }

            if (actor === 'SYSTEM') {
                const expired =
                    order.status ===
                    OrderStatus.PENDING_PAYMENT &&
                    order.payment.method ===
                    PaymentMethod.BANK_TRANSFER &&
                    order.payment.status ===
                    PaymentStatus.PENDING &&
                    order.expiresAt !== null &&
                    order.expiresAt.getTime() <= Date.now();

                if (!expired) {
                    return null;
                }
            }

            OrderStateMachine.assertCanCancel(
                order.status,
                order.payment.status,
                actor,
            );

            const now = new Date();

            // Claim trạng thái đơn hàng.
            const updatedOrder =
                await tx.order.updateMany({
                    where: {
                        id: order.id,
                        status: order.status,
                    },

                    data: {
                        status: OrderStatus.CANCELLED,
                        cancelledAt: now,
                        expiresAt: null,
                    },
                });

            if (updatedOrder.count !== 1) {
                throw new ConflictException(
                    'Trạng thái đơn hàng đã thay đổi',
                );
            }

            // Chỉ hủy payment nếu vẫn đang PENDING.
            const updatedPayment =
                await tx.payment.updateMany({
                    where: {
                        id: order.payment.id,
                        status: PaymentStatus.PENDING,
                    },

                    data: {
                        status: PaymentStatus.CANCELLED,
                    },
                });

            if (updatedPayment.count !== 1) {
                throw new ConflictException(
                    'Trạng thái thanh toán đã thay đổi',
                );
            }

            // Hoàn kho và voucher trong cùng transaction.
            await this.inventory.restore(
                tx,
                order.items,
                order.promotionId,
            );

            await OrderHistoryWriter.write(tx, {
                orderId: order.id,

                event: actor === 'SYSTEM'
                    ? 'EXPIRED'
                    : 'CANCELLED',

                fromStatus: order.status,

                toStatus: OrderStatus.CANCELLED,

                actorType: actor,

                actorId: userId,

                description: actor === 'SYSTEM'
                    ? 'Đơn hàng hết thời hạn thanh toán'
                    : actor === 'CUSTOMER'
                        ? 'Khách hàng đã hủy đơn hàng'
                        : 'Quản trị viên đã hủy đơn hàng',
            });

            const result =
                await tx.order.findUniqueOrThrow({
                    where: {
                        id: order.id,
                    },

                    include: orderInclude,
                });

            return OrderResponseMapper.toResponse(
                result,
            );
        });
    }

    async updateStatus(
        orderId: string,
        nextStatus: OrderStatus,
        adminId: string,
    ) {
        if (nextStatus === OrderStatus.CANCELLED) {
            return this.cancelByAdmin(orderId, adminId);
        }

        return this.transaction(async (tx) => {
            const order =
                await tx.order.findUnique({
                    where: {
                        id: orderId,
                    },

                    include: orderInclude,
                });

            if (!order) {
                throw new NotFoundException(
                    'Không tìm thấy đơn hàng',
                );
            }

            if (order.status === nextStatus) {
                return OrderResponseMapper.toResponse(
                    order,
                );
            }

            if (!order.payment) {
                throw new ConflictException(
                    'Không tìm thấy thông tin thanh toán',
                );
            }

            // Không cho API quản lý trạng thái bỏ qua PaymentService.
            if (
                order.status === OrderStatus.PENDING_PAYMENT
            ) {
                throw new ConflictException(
                    'Đơn hàng cần được xác nhận thanh toán trước',
                );
            }

            OrderStateMachine.assertTransition(
                order.status,
                nextStatus,
            );

            OrderStateMachine.assertPaymentForTransition(
                nextStatus,
                order.payment.method,
                order.payment.status,
            );

            const result =
                await tx.order.updateMany({
                    where: {
                        id: orderId,
                        status: order.status,
                    },

                    data: {
                        status: nextStatus,

                        ...(nextStatus ===
                            OrderStatus.COMPLETED && {
                            completedAt: new Date(),
                        }),
                    },
                });

            if (result.count !== 1) {
                throw new ConflictException(
                    'Trạng thái đơn hàng vừa thay đổi',
                );
            }

            await OrderHistoryWriter.write(tx, {
                orderId,
                event: 'STATUS_CHANGED',
                fromStatus: order.status,
                toStatus: nextStatus,
                actorType: 'ADMIN',
                actorId: adminId,
            });

            const updated =
                await tx.order.findUniqueOrThrow({
                    where: {
                        id: orderId,
                    },

                    include: orderInclude,
                });

            return OrderResponseMapper.toResponse(
                updated,
            );
        });
    }
}