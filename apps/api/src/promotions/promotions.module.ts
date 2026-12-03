import { Module } from '@nestjs/common';
import { PromotionsService } from './promotions.service.js';

@Module({
  providers: [PromotionsService]
})
export class PromotionsModule {}
