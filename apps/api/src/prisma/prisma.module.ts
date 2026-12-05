
import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service.js';
import { PrismaTransactionService } from './prisma-transaction.service.js';

@Global()
@Module({
  providers: [PrismaService, PrismaTransactionService],
  exports: [PrismaService, PrismaTransactionService],
})
export class PrismaModule { }
