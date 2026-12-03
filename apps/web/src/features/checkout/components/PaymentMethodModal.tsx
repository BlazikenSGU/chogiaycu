import {
    useState,
} from 'react';

import {
    Banknote,
    Landmark,
    RefreshCw,
} from 'lucide-react';

import CheckoutDialog from './CheckoutDialog';
import CheckoutOption from './CheckoutOption';

import {
    usePaymentMethods,
} from '../hooks/usePaymentMethods';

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

    const methodsQuery =
        usePaymentMethods(open);

    const bankTransfer =
        methodsQuery.data?.find(
            item =>
                item.method === 'BANK_TRANSFER',
        );

    const checkingMethods =
        methodsQuery.isFetching;

    const bankTransferAvailable =
        methodsQuery.isSuccess &&
        !checkingMethods &&
        bankTransfer?.enabled === true;

    const selectedMethodAvailable =
        method === 'COD' ||
        bankTransferAvailable;

    function handleConfirm() {
        if (
            loading ||
            !selectedMethodAvailable
        ) return;

        onConfirm(method);
    }

    return (
        <CheckoutDialog
            open={open}
            title="Phương thức thanh toán"
            onClose={() => {
                if (!loading) {
                    setMethod('COD');
                    onClose();
                }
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
                        disabled={
                            loading ||
                            !selectedMethodAvailable
                        }
                        onClick={handleConfirm}
                        className="w-full cursor-pointer rounded-full bg-black py-4 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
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
                    onSelect={() =>
                        setMethod('COD')
                    }
                />

                <div
                    className={
                        !bankTransferAvailable
                            ? 'cursor-not-allowed opacity-50'
                            : ''
                    }
                >
                    <CheckoutOption
                        title="Chuyển khoản ngân hàng"
                        description={
                            checkingMethods
                                ? 'Đang kiểm tra khả dụng...'
                                : bankTransferAvailable
                                    ? 'Thanh toán bằng VietQR'
                                    : bankTransfer?.disabledReason ??
                                        'Tạm thời không khả dụng'
                        }
                        icon={<Landmark size={22} />}
                        selected={
                            method === 'BANK_TRANSFER' &&
                            bankTransferAvailable
                        }
                        disabled={
                            loading ||
                            !bankTransferAvailable
                        }
                        onSelect={() => {
                            if (
                                !loading &&
                                bankTransferAvailable
                            ) {
                                setMethod('BANK_TRANSFER');
                            }
                        }}
                    />
                </div>

                {method === 'BANK_TRANSFER' &&
                    !bankTransferAvailable &&
                    !checkingMethods && (
                        <p className="text-xs text-neutral-600">
                            Chuyển khoản không còn khả dụng.
                            Vui lòng chọn COD hoặc thử lại.
                        </p>
                    )}

                {methodsQuery.isError && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-neutral-100 p-3 text-xs text-neutral-600">

                        <span>
                            Không thể kiểm tra phương thức
                            chuyển khoản.
                        </span>

                        <button
                            type="button"
                            disabled={
                                loading ||
                                checkingMethods
                            }
                            onClick={() =>
                                void methodsQuery.refetch()
                            }
                            className="flex items-center gap-2 font-medium"
                        >
                            <RefreshCw size={14} />
                            Thử lại
                        </button>
                    </div>
                )}
            </div>

            {method === 'BANK_TRANSFER' &&
                bankTransferAvailable && (
                    <p className="mt-5 rounded-xl bg-neutral-100 p-4 text-sm text-neutral-600">
                        Vui lòng chuyển khoản và chờ xác nhận
                        trong thời hạn thanh toán của đơn hàng.
                    </p>
                )}
        </CheckoutDialog>
    );
}