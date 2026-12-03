import {
    IsBoolean,
    IsNotEmpty,
    IsOptional,
    IsString,
    Matches,
    MaxLength,
} from 'class-validator';

import { Transform } from 'class-transformer';

export class CreateAddressDto {
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value,
    )
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    label!: string;

    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value,
    )
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    recipientName!: string;

    @IsString()
    @Matches(/^(0|\+84)[0-9]{9}$/, {
        message: 'Số điện thoại không hợp lệ',
    })
    phone!: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    province!: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    ward!: string;

    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value,
    )
    @IsString()
    @IsNotEmpty()
    @MaxLength(255)
    addressLine!: string;

    @IsOptional()
    @IsBoolean()
    isDefault?: boolean;
}