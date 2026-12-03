import {
    Controller,
    Get,
} from '@nestjs/common';

import { ShippingService } from './shipping.service.js';

@Controller('shipping')
export class ShippingController {
    constructor(
        private readonly shippingService: ShippingService,
    ) {}

    @Get('methods')
    findAll() {
        return this.shippingService.findAll();
    }
}