import { Transform } from 'class-transformer';

import {
    IsBoolean,
    IsString,
    IsIn,
    MaxLength,
} from 'class-validator';

export class UpdatePaymentSettingsDto {
    @IsBoolean()
    bankTransferEnabled!: boolean;

    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value,
    )
    @IsString()
    @MaxLength(6)
    bankBin!: string;

    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value,
    )
    @IsString()
    @MaxLength(100)
    bankName!: string;

    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value,
    )
    @IsString()
    @MaxLength(34)
    accountNumber!: string;

    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value,
    )
    @IsString()
    @MaxLength(150)
    accountName!: string;

    @IsString()
    @IsIn(['compact2', 'compact', 'qr_only', 'print'])
    qrTemplate!: string;
}