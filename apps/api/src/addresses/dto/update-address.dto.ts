import {
    IsNotEmpty,
    IsString,
    Matches,
    MaxLength,
    ValidateIf,
} from 'class-validator';

import { Transform } from 'class-transformer';

export class UpdateAddressDto {
    @ValidateIf((_, value) => value !== undefined)
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value,
    )
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    label?: string;

    @ValidateIf((_, value) => value !== undefined)
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value,
    )
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    recipientName?: string;

    @ValidateIf((_, value) => value !== undefined)
    @IsString()
    @Matches(/^(0|\+84)[0-9]{9}$/)
    phone?: string;

    @ValidateIf((_, value) => value !== undefined)
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    province?: string;

    @ValidateIf((_, value) => value !== undefined)
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    ward?: string;

    @ValidateIf((_, value) => value !== undefined)
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value,
    )
    @IsString()
    @IsNotEmpty()
    @MaxLength(255)
    addressLine?: string;
}