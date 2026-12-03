import {
    IsInt,
    IsOptional,
    IsString,
    IsNotEmpty,
    MaxLength,
    Min,
} from 'class-validator';

import {
    Transform,
} from 'class-transformer';

export class ConfirmPaymentDto {
    @IsInt()
    @Min(0)
    receivedAmount!: number;

    @IsOptional()
    @Transform(({ value }) =>
        typeof value === 'string'
            ? value.trim()
            : value,
    )
    @IsString()
    @IsNotEmpty()
    @MaxLength(150)
    transactionRef?: string;
}