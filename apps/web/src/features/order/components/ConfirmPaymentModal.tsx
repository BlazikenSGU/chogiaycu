import { useState } from 'react';

import {
    useMutation,
    useQueryClient,
} from '@tanstack/react-query';

import CheckoutDialog from '../../checkout/components/CheckoutDialog';

import {
    adminOrdersApi,
} from '../api/admin-orders.api';

import type {
    OrderPayment,
} from '../types/order.types';

import { notify } from '../../../lib/notify';

export default function ConfirmPaymentModal({
    payment,
    onClose,
}: {
    payment: OrderPayment;
    onClose: () => void;
}) {
    const [amount, setAmount] = useState('');

    const [transactionRef, setTransactionRef] =
        useState('');

    const [verified, setVerified] =
        useState(false);

    const queryClient = useQueryClient();

    const bankTransfer =
        payment.method === 'BANK_TRANSFER';

    const mutation = useMutation({
        mutationFn: () =>
            adminOrdersApi.confirmPayment(
                payment.id,
                {
                    receivedAmount: Number(amount),

                    transactionRef: bankTransfer
                        ? transactionRef.trim()
                        : undefined,
                },
            ),

        onSuccess: () => {
            notify.success(
                'Đã xác nhận thanh toán và phát hành hóa đơn',
            );

            void queryClient.invalidateQueries({
                queryKey: ['admin-orders'],
            });

            onClose();
        },

        onError: error => {
            notify.apiError(
                error,
                'Không thể xác nhận thanh toán',
            );
        },
    });

    return (
        <CheckoutDialog
            open
            title="Xác nhận thanh toán"
            onClose={() => {
                if (!mutation.isPending) onClose();
            }}
        >
            <form
                onSubmit={event => {
                    event.preventDefault();

                    if (
                        !verified ||
                        amount.trim() === '' ||
                        Number(amount) !== payment.amount ||
                        (bankTransfer && !transactionRef.trim()) ||
                        mutation.isPending
                    ) {
                        return;
                    }

                    mutation.mutate();
                }}
                className="space-y-5"
            >
                <p className="font-semibold">
                    Số tiền cần nhận:
                    {' '}
                    {payment.amount.toLocaleString('vi-VN')} ₫
                </p>

                <label className="block">
                    <span className="mb-2 block text-sm">
                        Số tiền thực nhận
                    </span>

                    <input
                        required
                        type="number"
                        min={0}
                        step={1}
                        value={amount}
                        onChange={event =>
                            setAmount(event.target.value)
                        }
                        className="w-full rounded-xl border p-3"
                    />
                </label>

                {bankTransfer && (
                    <label className="block">
                        <span className="mb-2 block text-sm">
                            Mã giao dịch ngân hàng
                        </span>

                        <input
                            required
                            value={transactionRef}
                            onChange={event =>
                                setTransactionRef(event.target.value)
                            }
                            className="w-full rounded-xl border p-3"
                        />
                    </label>
                )}

                <label className="flex items-start gap-3 text-sm">
                    <input
                        type="checkbox"
                        checked={verified}
                        onChange={event =>
                            setVerified(event.target.checked)
                        }
                    />

                    Tôi đã đối chiếu giao dịch và xác nhận
                    cửa hàng thực tế đã nhận tiền.
                </label>

                <button
                    type="submit"
                    disabled={
                        !verified ||
                        mutation.isPending ||
                        amount.trim() === '' ||
                        Number(amount) !== payment.amount ||
                        (bankTransfer && !transactionRef.trim())
                    }
                    className="w-full rounded-full bg-black py-4 text-white disabled:opacity-40"
                >
                    Xác nhận đã nhận tiền
                </button>
            </form>
        </CheckoutDialog>
    );
}