
import {
    Injectable,
    ConflictException,
} from '@nestjs/common';

import {
    Prisma,
} from '../generated/prisma/client.js';

import {
    PrismaService,
} from './prisma.service.js';

@Injectable()
export class PrismaTransactionService {
    constructor(
        private readonly prisma: PrismaService,
    ) {}

    async run<T>(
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
                            Prisma.TransactionIsolationLevel
                                .Serializable,
                    },
                );
            } catch (error) {
                if (
                    error instanceof
                    Prisma.PrismaClientKnownRequestError
                ) {
                    if (error.code === 'P2034') {
                        continue;
                    }

                    if (error.code === 'P2002') {
                        throw new ConflictException(
                            'Dữ liệu đã tồn tại hoặc bị trùng',
                        );
                    }
                }

                throw error;
            }
        }

        throw new ConflictException(
            'Dữ liệu vừa thay đổi, vui lòng thử lại',
        );
    }
}
