import {
    IsString,
    MinLength,
    MaxLength,
} from 'class-validator';

import { Transform } from 'class-transformer';

export class ResolveTransactionDto {
    @Transform(({ value }) =>
        typeof value === 'string'
            ? value.trim()
            : value,
    )
    @IsString()
    @MinLength(10)
    @MaxLength(2000)
    note!: string;
}