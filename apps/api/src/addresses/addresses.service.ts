import {
    Injectable,
    NotFoundException,
    ConflictException,
} from '@nestjs/common';

import { Prisma } from '../generated/prisma/client.js';

import { PrismaService } from '../prisma/prisma.service.js';

import { CreateAddressDto } from './dto/create-address.dto.js';
import { UpdateAddressDto } from './dto/update-address.dto.js';

@Injectable()
export class AddressesService {
    constructor(
        private readonly prisma: PrismaService,
    ) {}

    private async transaction<T>(
        callback: (
            tx: Prisma.TransactionClient,
        ) => Promise<T>,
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
                    error.code === 'P2034';

                if (!retryable) {
                    throw error;
                }
            }
        }

        throw new ConflictException(
            'Dữ liệu địa chỉ vừa thay đổi, vui lòng thử lại',
        );
    }

    private async findOwnedAddress(
        tx: Prisma.TransactionClient,
        userId: string,
        addressId: string,
    ) {
        const address = await tx.address.findFirst({
            where: {
                id: addressId,
                userId,
            },
        });

        if (!address) {
            throw new NotFoundException(
                'Không tìm thấy địa chỉ giao hàng',
            );
        }

        return address;
    }

    async findAll(userId: string) {
        return this.prisma.address.findMany({
            where: {
                userId,
            },
            orderBy: [
                { isDefault: 'desc' },
                { createdAt: 'desc' },
            ],
        });
    }

    async create(
        userId: string,
        dto: CreateAddressDto,
    ) {
        return this.transaction(async (tx) => {
            const count = await tx.address.count({
                where: { userId },
            });

            if (count >= 10) {
                throw new ConflictException(
                    'Bạn chỉ có thể lưu tối đa 10 địa chỉ',
                );
            }

            const isDefault =
                count === 0 || dto.isDefault === true;

            if (isDefault) {
                await tx.address.updateMany({
                    where: {
                        userId,
                        isDefault: true,
                    },
                    data: {
                        isDefault: false,
                    },
                });
            }

            return tx.address.create({
                data: {
                    userId,
                    label: dto.label.trim(),
                    recipientName: dto.recipientName.trim(),
                    phone: dto.phone,
                    province: dto.province.trim(),
                    ward: dto.ward.trim(),
                    addressLine: dto.addressLine.trim(),
                    isDefault,
                },
            });
        });
    }

    async update(
        userId: string,
        addressId: string,
        dto: UpdateAddressDto,
    ) {
        return this.transaction(async (tx) => {
            await this.findOwnedAddress(
                tx,
                userId,
                addressId,
            );

            return tx.address.update({
                where: {
                    id: addressId,
                },
                data: {
                    ...(dto.label !== undefined && {
                        label: dto.label.trim(),
                    }),
                    ...(dto.recipientName !== undefined && {
                        recipientName: dto.recipientName.trim(),
                    }),
                    ...(dto.phone !== undefined && {
                        phone: dto.phone,
                    }),
                    ...(dto.province !== undefined && {
                        province: dto.province.trim(),
                    }),
                    ...(dto.ward !== undefined && {
                        ward: dto.ward.trim(),
                    }),
                    ...(dto.addressLine !== undefined && {
                        addressLine: dto.addressLine.trim(),
                    }),
                },
            });
        });
    }

    async setDefault(
        userId: string,
        addressId: string,
    ) {
        return this.transaction(async (tx) => {
            await this.findOwnedAddress(
                tx,
                userId,
                addressId,
            );

            await tx.address.updateMany({
                where: {
                    userId,
                    isDefault: true,
                },
                data: {
                    isDefault: false,
                },
            });

            return tx.address.update({
                where: {
                    id: addressId,
                },
                data: {
                    isDefault: true,
                },
            });
        });
    }

    async remove(
        userId: string,
        addressId: string,
    ) {
        return this.transaction(async (tx) => {
            const address = await this.findOwnedAddress(
                tx,
                userId,
                addressId,
            );

            await tx.address.delete({
                where: {
                    id: addressId,
                },
            });

            if (address.isDefault) {
                const nextAddress =
                    await tx.address.findFirst({
                        where: { userId },
                        orderBy: [
                            { createdAt: 'desc' },
                            { id: 'asc' },
                        ],
                    });

                if (nextAddress) {
                    await tx.address.update({
                        where: {
                            id: nextAddress.id,
                        },
                        data: {
                            isDefault: true,
                        },
                    });
                }
            }

            return {
                message: 'Xóa địa chỉ thành công',
            };
        });
    }
}