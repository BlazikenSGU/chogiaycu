import type {
    CheckoutPricing,
} from '../types/checkout.types';

interface Props {
    pricing?: CheckoutPricing;
    disabled?: boolean;
    loading?: boolean;
    onContinue: () => void;
}

export default function CheckoutSummary({
    pricing,
    disabled,
    loading,
    onContinue,
}: Props) {
    const money = (value: number) =>
        `${value.toLocaleString('vi-VN')} ₫`;

    return (
        <section className="rounded-3xl border border-neutral-200 p-5 lg:sticky lg:top-6">
            <h2 className="mb-6 text-lg font-bold">
                Chi tiết thanh toán
            </h2>

            {pricing ? (
                <div className="space-y-4 text-sm">
                    <div className="flex justify-between">
                        <span className="text-neutral-500">
                            Tạm tính
                        </span>
                        <span>{money(pricing.subtotal)}</span>
                    </div>

                    <div className="flex justify-between">
                        <span className="text-neutral-500">
                            Phí vận chuyển
                        </span>
                        <span>{money(pricing.shippingFee)}</span>
                    </div>

                    <div className="flex justify-between">
                        <span className="text-neutral-500">
                            Giảm giá
                        </span>
                        <span className="text-green-600">
                            -{money(pricing.discountAmount)}
                        </span>
                    </div>

                    <div className="flex justify-between border-t border-neutral-200 pt-5">
                        <span className="font-semibold">
                            Tổng thanh toán
                        </span>

                        <strong className="text-xl">
                            {money(pricing.totalAmount)}
                        </strong>
                    </div>
                </div>
            ) : (
                <p className="text-sm text-neutral-500">
                    Chọn địa chỉ và phương thức vận chuyển
                    để tính tổng thanh toán.
                </p>
            )}

            <button
                type="button"
                disabled={disabled || loading || !pricing}
                onClick={onContinue}
                className="
                    mt-6 w-full rounded-full
                    bg-black px-5 py-4
                    font-semibold text-white
                    hover:bg-neutral-800
                    disabled:cursor-not-allowed
                    disabled:opacity-40
                "
            >
                {loading
                    ? 'Đang xử lý...'
                    : 'Tiếp tục thanh toán'}
            </button>
        </section>
    );
}