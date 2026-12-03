import {
    Injectable,
    BadRequestException,
    ConflictException,
} from '@nestjs/common';

import type {
    Prisma,
} from '../../generated/prisma/client.js';

import {
    PaymentMethod,
} from '../../generated/prisma/enums.js';

import {
    PrismaService,
} from '../../prisma/prisma.service.js';

import {
    UpdatePaymentSettingsDto,
} from '../dto/update-payment-settings.dto.js';

const SETTINGS_ID = 'default';

interface BankAccount {
    bankBin: string | null;
    bankName: string | null;
    accountNumber: string | null;
    accountName: string | null;
    qrTemplate: string;
}

interface BankSnapshot {
    bankBin: string;
    bankName: string;
    accountNumber: string;
    accountName: string;
    qrTemplate: string;
}

@Injectable()
export class PaymentSettingsService {
    constructor(
        private readonly prisma: PrismaService,
    ) {}

    private isConfigured(
        account: BankAccount | null,
    ): account is BankSnapshot {
        return Boolean(
            account &&
            /^\d{6}$/.test(account.bankBin ?? '') &&
            account.bankName?.trim() &&
            /^\d{1,34}$/.test(
                account.accountNumber ?? '',
            ) &&
            account.accountName?.trim() &&
            ['compact2', 'compact', 'qr_only', 'print']
                .includes(account.qrTemplate),
        );
    }

    async getSettings() {
        const settings =
            await this.prisma.paymentSettings.findUnique({
                where: {
                    id: SETTINGS_ID,
                },
            });

        const configured =
            this.isConfigured(settings);

        return {
            bankTransferEnabled:
                settings?.bankTransferEnabled ?? false,

            bankBin:
                settings?.bankBin ?? '',

            bankName:
                settings?.bankName ?? '',

            accountNumber:
                settings?.accountNumber ?? '',

            accountName:
                settings?.accountName ?? '',

            qrTemplate:
                settings?.qrTemplate ?? 'compact2',

            configured,

            available:
                configured &&
                Boolean(settings?.bankTransferEnabled),

            updatedAt:
                settings?.updatedAt ?? null,
        };
    }

    async update(
        adminId: string,
        dto: UpdatePaymentSettingsDto,
    ) {
        const data = {
            bankTransferEnabled:
                dto.bankTransferEnabled,

            bankBin:
                dto.bankBin.trim() || null,

            bankName:
                dto.bankName.trim() || null,

            accountNumber:
                dto.accountNumber.trim() || null,

            accountName:
                dto.accountName.trim() || null,

            qrTemplate:
                dto.qrTemplate,

            updatedBy:
                adminId,
        };

        if (
            data.bankBin &&
            !/^\d{6}$/.test(data.bankBin)
        ) {
            throw new BadRequestException(
                'Mã BIN ngân hàng không hợp lệ',
            );
        }

        if (
            data.accountNumber &&
            !/^\d{1,34}$/.test(data.accountNumber)
        ) {
            throw new BadRequestException(
                'Số tài khoản không hợp lệ',
            );
        }

        if (
            data.bankTransferEnabled &&
            !this.isConfigured(data)
        ) {
            throw new BadRequestException(
                'Vui lòng nhập đầy đủ thông tin ngân hàng',
            );
        }

        await this.prisma.paymentSettings.upsert({
            where: {
                id: SETTINGS_ID,
            },

            create: {
                id: SETTINGS_ID,
                ...data,
            },

            update: data,
        });

        return this.getSettings();
    }

    async getAvailableMethods() {
        const settings = await this.getSettings();

        return [
            {
                method: PaymentMethod.COD,
                enabled: true,
                disabledReason: null,
            },
            {
                method: PaymentMethod.BANK_TRANSFER,

                enabled: settings.available,

                disabledReason: settings.available
                    ? null
                    : 'Chuyển khoản ngân hàng tạm thời không khả dụng',
            },
        ];
    }

    async requireBankTransfer(
        tx: Prisma.TransactionClient,
    ): Promise<BankSnapshot> {
        const settings =
            await tx.paymentSettings.findUnique({
                where: {
                    id: SETTINGS_ID,
                },
            });

        if (
            !settings ||
            !settings.bankTransferEnabled ||
            !this.isConfigured(settings)
        ) {
            throw new ConflictException(
                'Chuyển khoản ngân hàng tạm thời không khả dụng. Vui lòng chọn phương thức khác.',
            );
        }

        return {
            bankBin: settings.bankBin,
            bankName: settings.bankName,
            accountNumber: settings.accountNumber,
            accountName: settings.accountName,
            qrTemplate: settings.qrTemplate,
        };
    }
}