
import {
    IsString,
    IsNotEmpty,
    IsOptional,
    IsInt,
    Min,
    Max,
    MaxLength,
    IsUUID,
    IsDateString,
    Matches,
} from 'class-validator';

import { Transform } from 'class-transformer';

export class CreatePaymentTransactionDto {
    @IsOptional()
    @IsUUID()
    paymentId?: string;

    @Transform(({ value }) =>
        typeof value === 'string'
            ? value.trim()
            : value,
    )
    @IsString()
    @IsNotEmpty()
    @MaxLength(150)
    transactionRef!: string;

    @IsString()
    @Matches(/^\d{6}$/)
    bankBin!: string;

    @IsString()
    @Matches(/^\d{1,34}$/)
    accountNumber!: string;

    @IsInt()
    @Min(1)
    @Max(2147483647)
    amount!: number;

    @IsDateString()
    receivedAt!: string;

    @IsOptional()
    @IsString()
    @MaxLength(1000)
    description?: string;
}
