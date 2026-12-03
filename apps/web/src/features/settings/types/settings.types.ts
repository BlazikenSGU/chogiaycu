export type QrTemplate =
    | 'compact2'
    | 'compact'
    | 'qr_only'
    | 'print';

export interface UpdatePaymentSettingsDto {
    bankTransferEnabled: boolean;
    bankBin: string;
    bankName: string;
    accountNumber: string;
    accountName: string;
    qrTemplate: QrTemplate;
}

export interface PaymentSettings
    extends UpdatePaymentSettingsDto {

    configured: boolean;
    available: boolean;
    updatedAt: string | null;
}