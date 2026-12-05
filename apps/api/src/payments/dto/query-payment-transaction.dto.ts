
import { Type } from 'class-transformer';

import {
    IsOptional,
    IsString,
    IsEnum,
    IsInt,
    Min,
    Max,
    MaxLength,
} from 'class-validator';

import {
    ReconciliationStatus,
} from '../../generated/prisma/enums.js';

export class QueryPaymentTransactionDto {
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
    @MaxLength(150)
    search?: string;

    @IsOptional()
    @IsEnum(ReconciliationStatus)
    status?: ReconciliationStatus;
}
