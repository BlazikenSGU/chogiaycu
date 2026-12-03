import {
    Injectable,
    ConflictException,
    ServiceUnavailableException,
} from '@nestjs/common';

import {
    OrderStatus,
    PaymentMethod,
    PaymentStatus,
} from '../../generated/prisma/enums.js';

import type {
    PaymentStrategy,
    PaymentContext,
    PaymentInstructions,
} from './payment-strategy.interface.js';

@Injectable()
export class BankTransferPaymentStrategy
    implements PaymentStrategy {

    readonly method =
        PaymentMethod.BANK_TRANSFER;

    getInstructions(
        context: PaymentContext,
    ): PaymentInstructions {
        this.validateConfirmation(context);

        const bankBin =
            context.bankBin?.trim();

        const bankName =
            context.bankName?.trim();

        const accountNumber =
            context.accountNumber?.trim();

        const accountName =
            context.accountName?.trim();

        const template =
            context.qrTemplate ?? 'compact2';

        if (
            !bankBin ||
            !bankName ||
            !accountNumber ||
            !accountName
        ) {
            throw new ServiceUnavailableException(
                'Giao dịch chưa có thông tin tài khoản nhận thanh toán',
            );
        }

        const transferContent =
            context.paymentNumber;

        const params = new URLSearchParams({
            amount: String(context.amount),
            addInfo: transferContent,
            accountName,
        });

        const qrUrl =
            `https://img.vietqr.io/image/` +
            `${encodeURIComponent(bankBin)}-` +
            `${encodeURIComponent(accountNumber)}-` +
            `${encodeURIComponent(template)}.png?` +
            params.toString();

        return {
            method: this.method,

            message:
                'Chuyển khoản đúng số tiền và nội dung thanh toán',

            bankTransfer: {
                bankBin,
                bankName,
                accountNumber,
                accountName,
                amount: context.amount,
                transferContent,
                qrUrl,
            },
        };
    }

    validateConfirmation(
        context: PaymentContext,
    ): void {
        if (
            context.paymentStatus !==
            PaymentStatus.PENDING
        ) {
            throw new ConflictException(
                'Thanh toán không ở trạng thái chờ xử lý',
            );
        }

        if (
            context.orderStatus !==
            OrderStatus.PENDING_PAYMENT
        ) {
            throw new ConflictException(
                'Đơn hàng không còn chờ thanh toán',
            );
        }

        if (
            !context.expiresAt ||
            context.expiresAt.getTime() <= Date.now()
        ) {
            throw new ConflictException(
                'Đơn hàng đã hết thời gian thanh toán',
            );
        }
    }

    getNextOrderStatus(): OrderStatus {
        return OrderStatus.CONFIRMED;
    }
}