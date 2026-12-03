import {
    useState,
} from 'react';

import {
    Banknote,
    Landmark,
} from 'lucide-react';

import CheckoutDialog from './CheckoutDialog';
import CheckoutOption from './CheckoutOption';

import type {
    PaymentMethod,
} from '../types/checkout.types';

interface Props {
    open: boolean;
    total: number;
    loading: boolean;
    onClose: () => void;
    onConfirm: (method: PaymentMethod) => void;
}

export default function PaymentMethodModal({
    open,
    total,
    loading,
    onClose,
    onConfirm,
}: Props) {
    const [method, setMethod] =
        useState<PaymentMethod>('COD');

    return (
        <CheckoutDialog
            open={open}
            title="Phương thức thanh toán"
            onClose={() => {
                if (!loading) onClose();
            }}
            footer={
                <div className="space-y-4">
                    <div className="flex justify-between">
                        <span>Tổng thanh toán</span>

                        <strong className="text-xl">
                            {total.toLocaleString('vi-VN')} ₫
                        </strong>
                    </div>

                    <button
                        type="button"
                        disabled={loading}
                        onClick={() => onConfirm(method)}
                        className="w-full rounded-full bg-black py-4 font-semibold text-white disabled:opacity-50"
                    >
                        {loading
                            ? 'Đang tạo đơn hàng...'
                            : 'Xác nhận đặt hàng'}
                    </button>
                </div>
            }
        >
            <div className="space-y-3">
                <CheckoutOption
                    title="Thanh toán khi nhận hàng"
                    description="Cash on Delivery (COD)"
                    icon={<Banknote size={22} />}
                    selected={method === 'COD'}
                    disabled={loading}
                    onSelect={() => setMethod('COD')}
                />

                <CheckoutOption
                    title="Chuyển khoản ngân hàng"
                    description="Thanh toán bằng VietQR"
                    icon={<Landmark size={22} />}
                    selected={method === 'BANK_TRANSFER'}
                    disabled={loading}
                    onSelect={() =>
                        setMethod('BANK_TRANSFER')
                    }
                />
            </div>

            {method === 'BANK_TRANSFER' && (
                <p className="mt-5 rounded-xl bg-neutral-100 p-4 text-sm text-neutral-600">
                    Vui lòng chuyển khoản và chờ xác nhận
                    trong thời hạn thanh toán của đơn hàng.
                </p>
            )}
        </CheckoutDialog>
    );
}