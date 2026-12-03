import {
    useState,
} from 'react';

import {
    TicketPercent,
} from 'lucide-react';

import CheckoutDialog from './CheckoutDialog';
import CheckoutOption from './CheckoutOption';

import {
    notify,
} from '../../../lib/notify';

import type {
    Promotion,
} from '../types/checkout.types';

interface Props {
    open: boolean;
    promotions: Promotion[];
    selectedCode: string;
    subtotal: number;
    onClose: () => void;
    onApply: (code: string) => Promise<void>;
}

export default function PromotionModal({
    open,
    promotions,
    selectedCode,
    subtotal,
    onClose,
    onApply,
}: Props) {
    const [code, setCode] =
        useState(selectedCode);

    const [loading, setLoading] =
        useState(false);

    async function apply(value: string) {
        if (loading) return;

        setLoading(true);

        try {
            await onApply(value);

            notify.success(
                value
                    ? 'Đã áp dụng mã giảm giá'
                    : 'Đã bỏ mã giảm giá',
            );

            onClose();
        } catch (error) {
            notify.apiError(
                error,
                'Mã giảm giá không hợp lệ',
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <CheckoutDialog
            open={open}
            title="Mã giảm giá"
            onClose={() => {
                if (!loading) onClose();
            }}
            footer={
                <button
                    type="button"
                    disabled={loading}
                    onClick={() => void apply(code)}
                    className="w-full rounded-full bg-black py-4 font-semibold text-white disabled:opacity-50"
                >
                    {loading ? 'Đang kiểm tra...' : 'Áp dụng'}
                </button>
            }
        >
            <input
                value={code}
                onChange={event =>
                    setCode(event.target.value.toUpperCase())
                }
                placeholder="Nhập mã giảm giá"
                className="mb-5 w-full rounded-full border border-neutral-200 px-5 py-4 outline-none focus:border-black"
            />

            <div className="space-y-3">
                {promotions.map(promotion => {
                    const eligible =
                        subtotal >= promotion.minOrderAmount;

                    return (
                        <CheckoutOption
                            key={promotion.id}
                            title={promotion.code}
                            description={
                                `${promotion.name} · Đơn tối thiểu ${
                                    promotion.minOrderAmount.toLocaleString('vi-VN')
                                } ₫`
                            }
                            icon={<TicketPercent size={20} />}
                            selected={code === promotion.code}
                            disabled={!eligible || loading}
                            onSelect={() =>
                                setCode(promotion.code)
                            }
                        />
                    );
                })}
            </div>

            {selectedCode && (
                <button
                    type="button"
                    disabled={loading}
                    onClick={() => void apply('')}
                    className="mt-5 text-sm font-medium text-red-600"
                >
                    Bỏ mã giảm giá
                </button>
            )}
        </CheckoutDialog>
    );
}