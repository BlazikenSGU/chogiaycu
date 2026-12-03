import { Link } from 'react-router-dom';

import {
  formatProductPrice,
} from '../../products/utils/product.utils';

interface Props {
  selectedCount: number;
  totalPrice: number;
  onCheckout?: () => void;
  disabled?: boolean;
}

export default function CartSummary({
  selectedCount,
  totalPrice,
  onCheckout,
  disabled=false,
}: Props) {
  return (
    <aside className="rounded-3xl border border-neutral-200 bg-white p-6 md:sticky md:top-6">
      <h2 className="text-lg font-bold">
        Tổng đơn hàng
      </h2>

      <div className="mt-6 space-y-4 text-sm">
        <div className="flex justify-between">
          <span className="text-neutral-500">
            Tạm tính ({selectedCount})
          </span>

          <span className="font-semibold">
            {formatProductPrice(totalPrice)}
          </span>
        </div>

        <div className="flex justify-between gap-2">
          <span className="text-neutral-500">
            Vận chuyển
          </span>

          <span className="text-xs text-neutral-500">
            Tính khi thanh toán
          </span>
        </div>

        <div className="border-t border-neutral-100 pt-4">
          <div className="flex items-center justify-between">
            <span className="font-bold">
              Tổng cộng
            </span>

            <span className="text-xl font-extrabold">
              {formatProductPrice(totalPrice)}
            </span>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onCheckout}
        disabled={disabled || selectedCount === 0}
        className="mt-6 w-full rounded-full bg-black py-4 text-sm font-semibold text-white disabled:opacity-50"
      >
        Thanh toán ({selectedCount})
      </button>

      <Link
        to="/"
        className="mt-4 block text-center text-sm font-medium hover:underline"
      >
        Tiếp tục mua sắm
      </Link>
    </aside>
  );
}