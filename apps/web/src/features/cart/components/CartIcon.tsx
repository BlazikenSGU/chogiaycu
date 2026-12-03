import { ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';

import { useCart } from '../hooks/useCart';
import { useAuth } from '../../auth/hooks/useAuth';

export default function CartIcon() {
  const { data } = useCart();
  const { isAuthenticated } = useAuth();

  const count = isAuthenticated
    ? data?.totalItems ?? 0
    : 0;

  return (
    <Link
      to="/cart"
      aria-label={`Giỏ hàng, ${count} sản phẩm`}
      className="relative inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-neutral-100"
    >
      <ShoppingBag
        size={23}
        strokeWidth={1.7}
      />

      {count > 0 && (
        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-black px-1 text-[10px] font-bold text-white">
          {count > 99 ? '99+' : count}
        </span>
      )}
    </Link>
  );
}