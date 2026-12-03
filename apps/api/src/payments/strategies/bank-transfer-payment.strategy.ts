import {
    Injectable,
    ConflictException,
    ServiceUnavailableException,
} from '@nestjs/common';

import {
    ConfigService,
} from '@nestjs/config';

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

    constructor(
        private readonly config: ConfigService,
    ) {}

    getInstructions(
        context: PaymentContext,
    ): PaymentInstructions {
        this.validateConfirmation(context);

        const bankBin =
            this.config.get<string>(
                'PAYMENT_BANK_BIN',
            )?.trim();

        const accountNumber =
            this.config.get<string>(
                'PAYMENT_BANK_ACCOUNT_NUMBER',
            )?.trim();

        const accountName =
            this.config.get<string>(
                'PAYMENT_BANK_ACCOUNT_NAME',
            )?.trim();

        const bankName =
            this.config.get<string>(
                'PAYMENT_BANK_NAME',
            )?.trim();

        const template =
            this.config.get<string>(
                'PAYMENT_QR_TEMPLATE',
                'compact2',
            );

        if (
            !bankBin ||
            !accountNumber ||
            !accountName ||
            !bankName
        ) {
            throw new ServiceUnavailableException(
                'Chưa cấu hình tài khoản nhận thanh toán',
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