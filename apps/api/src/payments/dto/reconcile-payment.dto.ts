import { IsUUID } from 'class-validator';

export class ReconcilePaymentDto {
    @IsUUID()
    paymentId!: string;
}