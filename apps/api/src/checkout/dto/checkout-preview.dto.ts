import {
  ArrayNotEmpty,
  ArrayUnique,
  ArrayMaxSize,
  IsArray,
  IsUUID,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CheckoutPreviewDto {
  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  @ArrayMaxSize(100)
  @IsUUID('4', { each: true })
  cartItemIds!: string[];

  @IsUUID()
  addressId!: string;

  @IsUUID()
  shippingMethodId!: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  promotionCode?: string;
}