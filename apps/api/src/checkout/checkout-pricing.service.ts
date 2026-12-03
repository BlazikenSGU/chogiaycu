import {
  Injectable,
  BadRequestException,
} from '@nestjs/common';

import {
  PromotionType,
} from '../generated/prisma/client.js';

interface PricingPromotion {
  type: PromotionType;
  value: number;
  minOrderAmount: number;
  maxDiscount: number | null;
}

@Injectable()
export class CheckoutPricingService {
  calculate(
    subtotal: number,
    shippingFee: number,
    promotion?: PricingPromotion | null,
  ) {
    let discountAmount = 0;

    if (promotion) {
      if (subtotal < promotion.minOrderAmount) {
        throw new BadRequestException(
          'Đơn hàng chưa đạt giá trị tối thiểu',
        );
      }

      switch (promotion.type) {
        case PromotionType.PERCENTAGE:
          discountAmount = Math.floor(
            subtotal * promotion.value / 100,
          );
          break;

        case PromotionType.FIXED_AMOUNT:
          discountAmount = promotion.value;
          break;

        case PromotionType.FREE_SHIPPING:
          discountAmount = shippingFee;
          break;
      }

      if (promotion.maxDiscount !== null) {
        discountAmount = Math.min(
          discountAmount,
          promotion.maxDiscount,
        );
      }

      discountAmount = Math.max(
        0,
        Math.min(
          discountAmount,
          promotion.type === PromotionType.FREE_SHIPPING
            ? shippingFee
            : subtotal,
        ),
      );
    }

    return {
      subtotal,
      shippingFee,
      discountAmount,
      totalAmount:
        subtotal + shippingFee - discountAmount,
    };
  }
}