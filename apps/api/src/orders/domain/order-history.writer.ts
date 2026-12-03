import type {
    Prisma,
    OrderStatus,
    OrderHistoryActor,
    OrderHistoryEvent,
} from '../../generated/prisma/client.js';

interface WriteHistoryInput {
    orderId: string;
    event: OrderHistoryEvent;
    fromStatus?: OrderStatus | null;
    toStatus: OrderStatus;
    actorType: OrderHistoryActor;
    actorId?: string;
    description?: string;
}

export class OrderHistoryWriter {
    static async write(
        tx: Prisma.TransactionClient,
        input: WriteHistoryInput,
    ) {
        return tx.orderStatusHistory.create({
            data: input,
        });
    }
}