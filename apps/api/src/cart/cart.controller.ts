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

import { CartService } from './cart.service.js';

import { AddCartItemDto } from './dto/add-cart-item.dto.js';

import { UpdateCartItemDto } from './dto/update-cart-item.dto.js';

type AuthRequest = Request & {
  user: {
    id: string;
  };
};

@Controller('cart')
@UseGuards(JwtAuthGuard)
export class CartController {
  constructor(
    private readonly cartService: CartService,
  ) {}

  @Get()
  getCart(@Req() req: AuthRequest) {
    return this.cartService.getCart(
      req.user.id,
    );
  }

  @Post('items')
  addItem(
    @Req() req: AuthRequest,
    @Body() dto: AddCartItemDto,
  ) {
    return this.cartService.addItem(
      req.user.id,
      dto,
    );
  }

  @Patch('items/:id')
  updateItem(
    @Req() req: AuthRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCartItemDto,
  ) {
    return this.cartService.updateItem(
      req.user.id,
      id,
      dto,
    );
  }

  @Delete('items/:id')
  removeItem(
    @Req() req: AuthRequest,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.cartService.removeItem(
      req.user.id,
      id,
    );
  }

  @Delete()
  clearCart(@Req() req: AuthRequest) {
    return this.cartService.clearCart(
      req.user.id,
    );
  }
}