import {
    IsEnum,
    IsInt,
    IsOptional,
    IsString,
    Max,
    MaxLength,
    Min,
    IsIn,
} from 'class-validator';

import { Type } from 'class-transformer';

import {
    OrderStatus,
} from '../../generated/prisma/enums.js';

export class QueryOrderDto {
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(100000)
    page: number = 1;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(100)
    limit: number = 10;

    @IsOptional()
    @IsEnum(OrderStatus)
    status?: OrderStatus;

    @IsOptional()
    @IsString()
    @MaxLength(100)
    search?: string;

    @IsOptional()
    @IsIn(['ONGOING', 'COMPLETED', 'CANCELLED'])
    group?: 'ONGOING' | 'COMPLETED' | 'CANCELLED';
}