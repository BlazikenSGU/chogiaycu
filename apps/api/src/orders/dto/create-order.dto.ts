import {
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  IsInt,
  Min,
} from 'class-validator';

import {
  PaymentMethod,
} from '../../generated/prisma/client.js';

import {
  CheckoutPreviewDto,
} from '../../checkout/dto/checkout-preview.dto.js';

export class CreateOrderDto extends CheckoutPreviewDto {
  @IsEnum(PaymentMethod)
  paymentMethod!: PaymentMethod;

  @IsUUID()
  idempotencyKey!: string;

  @IsInt()
  @Min(0)
  expectedTotal!: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  customerNote?: string;
}