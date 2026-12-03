import {
  Injectable,
  BadRequestException,
} from '@nestjs/common';

import { randomUUID } from 'node:crypto';

import {
  Prisma,
  PaymentStatus,
} from '../generated/prisma/client.js';

@Injectable()
export class InvoicesService {
  async issue(
    tx: Prisma.TransactionClient,
    orderId: string,
  ) {
    const order = await tx.order.findUniqueOrThrow({
      where: { id: orderId },
      include: { payment: true },
    });

    if (
      order.payment?.status !== PaymentStatus.PAID
    ) {
      throw new BadRequestException(
        'Đơn hàng chưa thanh toán',
      );
    }

    return tx.invoice.upsert({
      where: { orderId },
      update: {},
      create: {
        orderId,
        invoiceNumber: `INV-${randomUUID()}`,

        subtotal: order.subtotal,
        shippingFee: order.shippingFee,
        discountAmount: order.discountAmount,
        totalAmount: order.totalAmount,

        customerName: order.recipientName,
        customerPhone: order.recipientPhone,

        customerAddress: [
          order.addressLine,
          order.ward,
          order.province,
        ].join(', '),
      },
    });
  }
}