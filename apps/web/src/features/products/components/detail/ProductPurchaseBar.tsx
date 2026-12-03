import { ShoppingBag } from 'lucide-react';

import {
  formatProductPrice,
} from '../../utils/product.utils';

interface Props {
  totalPrice: number;
  originalTotalPrice?: number | null;
  available: boolean;
  onAddToCart?: () => void;
  isPending?: boolean;
}

export default function ProductPurchaseBar({
  totalPrice,
  originalTotalPrice,
  available,
  onAddToCart,
  isPending = false,
}: Props) {
  const disabled =
    !available || !onAddToCart || isPending;

  return (
    <div className=" border-t border-neutral-100 bg-white pt-6">
      <div className="mx-auto grid max-w-7xl grid-cols-2 items-center gap-4">
        {/* Total Price */}
        <div className="min-w-0">
          <p className="mb-1 text-xs text-neutral-500">
            Tổng tiền
          </p>

          <p className="text-lg font-extrabold tracking-tight md:text-2xl">
            {formatProductPrice(totalPrice)}
          </p>

          {originalTotalPrice != null &&
            originalTotalPrice > totalPrice && (
              <p className="text-xs text-neutral-400 line-through">
                {formatProductPrice(
                  originalTotalPrice,
                )}
              </p>
            )}
        </div>

        {/* Add To Cart */}
        <button
          type="button"
          disabled={disabled}
          onClick={onAddToCart}
          className="flex min-h-14 min-w-0 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#111111] px-4 py-4 text-sm font-semibold text-white shadow-md transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ShoppingBag
            size={19}
            className="shrink-0"
          />

          <span>
            {isPending
              ? 'Đang thêm...'
              : !available
                ? 'Hết hàng'
                : 'Thêm vào giỏ'}
          </span>
        </button>
      </div>
    </div>
  );
}