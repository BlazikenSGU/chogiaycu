import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';

import {
  Prisma,
  ProductStatus,
} from '../generated/prisma/client.js';

import { AddCartItemDto } from './dto/add-cart-item.dto.js';
import { UpdateCartItemDto } from './dto/update-cart-item.dto.js';

const cartInclude = {
  items: {
    orderBy: {
      createdAt: 'desc',
    },
    include: {
      product: {
        include: {
          brand: true,
          category: true,
          images: {
            orderBy: {
              sortOrder: 'asc',
            },
          },
        },
      },
    },
  },
} satisfies Prisma.CartInclude;

@Injectable()
export class CartService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  private async transaction<T>(
    callback: (tx: Prisma.TransactionClient) => Promise<T>,
  ): Promise<T> {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        return await this.prisma.$transaction(
          callback,
          {
            isolationLevel:
              Prisma.TransactionIsolationLevel.Serializable,
          },
        );
      } catch (error) {
        const retryable =
          error instanceof
            Prisma.PrismaClientKnownRequestError &&
          ['P2034', 'P2002'].includes(error.code);

        if (!retryable) {
          throw error;
        }

        if (attempt === 2) {
          throw new ConflictException(
            'Giỏ hàng vừa thay đổi. Vui lòng thử lại.',
          );
        }
      }
    }

    throw new ConflictException();
  }

  private async getOrCreateCart(
    tx: Prisma.TransactionClient,
    userId: string,
  ) {
    return tx.cart.upsert({
      where: { userId },
      create: { userId },
      update: {},
    });
  }

  private validateProduct(
    product: {
      status: ProductStatus;
      stock: number;
    },
    quantity: number,
  ) {
    if (
      product.status !== ProductStatus.ACTIVE ||
      product.stock <= 0
    ) {
      throw new BadRequestException(
        'Sản phẩm không còn khả dụng',
      );
    }

    if (quantity > product.stock) {
      throw new BadRequestException(
        `Sản phẩm chỉ còn ${product.stock} trong kho`,
      );
    }

    if (quantity > 99) {
      throw new BadRequestException(
        'Số lượng tối đa là 99',
      );
    }
  }

  async getCart(userId: string) {
    const cart = await this.prisma.cart.findUnique({
      where: { userId },
      include: cartInclude,
    });

    const items = (cart?.items ?? []).map((item) => {
      const available =
        item.product.status === ProductStatus.ACTIVE &&
        item.product.stock >= item.quantity;

      return {
        ...item,
        available,
        subtotal:
          item.product.price * item.quantity,
      };
    });

    const availableItems = items.filter(
      (item) => item.available,
    );

    return {
      id: cart?.id ?? null,
      items,

      totalItems: items.reduce(
        (sum, item) => sum + item.quantity,
        0,
      ),

      totalPrice: availableItems.reduce(
        (sum, item) => sum + item.subtotal,
        0,
      ),
    };
  }

  async addItem(
    userId: string,
    dto: AddCartItemDto,
  ) {
    await this.transaction(async (tx) => {
      const product = await tx.product.findUnique({
        where: { id: dto.productId },
      });

      if (!product) {
        throw new NotFoundException(
          'Không tìm thấy sản phẩm',
        );
      }

      const cart = await this.getOrCreateCart(
        tx,
        userId,
      );

      const existing = await tx.cartItem.findUnique({
        where: {
          cartId_productId: {
            cartId: cart.id,
            productId: dto.productId,
          },
        },
      });

      const quantity =
        (existing?.quantity ?? 0) + dto.quantity;

      this.validateProduct(product, quantity);

      await tx.cartItem.upsert({
        where: {
          cartId_productId: {
            cartId: cart.id,
            productId: dto.productId,
          },
        },
        create: {
          cartId: cart.id,
          productId: dto.productId,
          quantity,
        },
        update: {
          quantity,
        },
      });
    });

    return this.getCart(userId);
  }

  async updateItem(
    userId: string,
    itemId: string,
    dto: UpdateCartItemDto,
  ) {
    await this.transaction(async (tx) => {
      const item = await tx.cartItem.findFirst({
        where: {
          id: itemId,
          cart: { userId },
        },
        include: {
          product: true,
        },
      });

      if (!item) {
        throw new NotFoundException(
          'Sản phẩm không tồn tại trong giỏ hàng',
        );
      }

      this.validateProduct(
        item.product,
        dto.quantity,
      );

      await tx.cartItem.update({
        where: { id: item.id },
        data: {
          quantity: dto.quantity,
        },
      });
    });

    return this.getCart(userId);
  }

  async removeItem(
    userId: string,
    itemId: string,
  ) {
    const result =
      await this.prisma.cartItem.deleteMany({
        where: {
          id: itemId,
          cart: { userId },
        },
      });

    if (result.count === 0) {
      throw new NotFoundException(
        'Sản phẩm không tồn tại trong giỏ hàng',
      );
    }

    return this.getCart(userId);
  }

  async clearCart(userId: string) {
    await this.prisma.cartItem.deleteMany({
      where: {
        cart: { userId },
      },
    });

    return this.getCart(userId);
  }
}