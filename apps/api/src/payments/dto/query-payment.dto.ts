
import { Type } from 'class-transformer';

import {
    IsOptional,
    IsInt,
    IsEnum,
    IsString,
    MaxLength,
    Min,
    Max,
} from 'class-validator';

import {
    PaymentMethod,
    PaymentStatus,
} from '../../generated/prisma/enums.js';

export class QueryPaymentDto {
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    page = 1;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(100)
    limit = 10;

    @IsOptional()
    @IsString()
    @MaxLength(100)
    search?: string;

    @IsOptional()
    @IsEnum(PaymentStatus)
    status?: PaymentStatus;

    @IsOptional()
    @IsEnum(PaymentMethod)
    method?: PaymentMethod;
}
