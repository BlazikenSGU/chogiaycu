import { ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function CartEmptyState() {
  return (
    <div className="flex flex-col items-center px-5 py-24 text-center">
      <div className="flex h-24 w-24 items-center justify-center rounded-full bg-neutral-100">
        <ShoppingBag
          size={42}
          strokeWidth={1.2}
        />
      </div>

      <h2 className="mt-6 text-xl font-bold">
        Giỏ hàng của bạn đang trống
      </h2>

      <p className="mt-2 text-sm text-neutral-500">
        Khám phá và tìm cho mình một đôi giày phù hợp.
      </p>

      <Link
        to="/"
        className="mt-6 rounded-full bg-black px-8 py-4 text-sm font-semibold text-white"
      >
        Khám phá sản phẩm
      </Link>
    </div>
  );
}