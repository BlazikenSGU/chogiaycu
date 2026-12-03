import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Patch,
    Post,
    Req,
    UseGuards,
    ParseUUIDPipe,
} from '@nestjs/common';

import type { Request } from 'express';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

import { AddressesService } from './addresses.service.js';

import { CreateAddressDto } from './dto/create-address.dto.js';
import { UpdateAddressDto } from './dto/update-address.dto.js';

type AuthRequest = Request & {
    user: {
        id: string;
    };
};

@Controller('addresses')
@UseGuards(JwtAuthGuard)
export class AddressesController {
    constructor(
        private readonly addressesService: AddressesService,
    ) {}

    @Get()
    findAll(@Req() req: AuthRequest) {
        return this.addressesService.findAll(
            req.user.id,
        );
    }

    @Post()
    create(
        @Req() req: AuthRequest,
        @Body() dto: CreateAddressDto,
    ) {
        return this.addressesService.create(
            req.user.id,
            dto,
        );
    }

    @Patch(':id')
    update(
        @Req() req: AuthRequest,
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: UpdateAddressDto,
    ) {
        return this.addressesService.update(
            req.user.id,
            id,
            dto,
        );
    }

    @Patch(':id/default')
    setDefault(
        @Req() req: AuthRequest,
        @Param('id', ParseUUIDPipe) id: string,
    ) {
        return this.addressesService.setDefault(
            req.user.id,
            id,
        );
    }

    @Delete(':id')
    remove(
        @Req() req: AuthRequest,
        @Param('id', ParseUUIDPipe) id: string,
    ) {
        return this.addressesService.remove(
            req.user.id,
            id,
        );
    }
}