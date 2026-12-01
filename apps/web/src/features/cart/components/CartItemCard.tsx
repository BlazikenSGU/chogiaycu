import {
  Minus,
  Plus,
  Trash2,
} from 'lucide-react';

import { Link } from 'react-router-dom';

import type {
  CartItem,
} from '../types/cart.types';

import {
  formatProductPrice,
} from '../../products/utils/product.utils';

interface Props {
  item: CartItem;
  selected: boolean;
  disabled: boolean;

  onSelect: (checked: boolean) => void;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
}

export default function CartItemCard({
  item,
  selected,
  disabled,
  onSelect,
  onQuantityChange,
  onRemove,
}: Props) {
  const { product, quantity } = item;

  const image =
    product.images.find(
      (image) => image.isPrimary,
    ) ?? product.images[0];

  const active =
    product.status === 'ACTIVE' &&
    product.stock > 0;

  return (
    <article className="flex items-start gap-3 border-b border-neutral-100 py-5 md:gap-5">
      <input
        type="checkbox"
        aria-label={`Chọn ${product.name}`}
        checked={selected}
        disabled={!item.available || disabled}
        onChange={(event) =>
          onSelect(event.target.checked)
        }
        className="mt-10 h-5 w-5 shrink-0 accent-black"
      />

      <Link
        to={`/products/${product.slug}`}
        className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-neutral-100 md:h-32 md:w-32"
      >
        {image && (
          <img
            src={image.url}
            alt={product.name}
            className="h-full w-full object-cover"
          />
        )}
      </Link>

      <div className="min-w-0 flex-1">
        <p className="text-xs text-neutral-500">
          {product.brand.name}
        </p>

        <Link
          to={`/products/${product.slug}`}
          className="font-bold hover:underline"
        >
          {product.name}
        </Link>

        <p className="mt-1 text-xs text-neutral-500">
          Size {product.size}
          {product.conditionPercent != null &&
            ` · Độ mới ${product.conditionPercent}%`}
        </p>

        <p className="mt-2 font-bold">
          {formatProductPrice(product.price)}
        </p>

        {!item.available && (
          <p className="mt-1 text-xs text-red-500">
            {active
              ? `Chỉ còn ${product.stock} sản phẩm`
              : 'Sản phẩm không còn khả dụng'}
          </p>
        )}

        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex items-center rounded-full border border-neutral-200">
            <button
              type="button"
              aria-label="Giảm số lượng"
              disabled={
                disabled ||
                !active ||
                quantity <= 1
              }
              onClick={() =>
                onQuantityChange(
                  Math.min(
                    quantity - 1,
                    product.stock,
                  ),
                )
              }
              className="p-2.5 disabled:opacity-30"
            >
              <Minus size={15} />
            </button>

            <span className="min-w-7 text-center text-sm font-semibold">
              {quantity}
            </span>

            <button
              type="button"
              aria-label="Tăng số lượng"
              disabled={
                disabled ||
                !active ||
                quantity >= product.stock ||
                quantity >= 99
              }
              onClick={() =>
                onQuantityChange(quantity + 1)
              }
              className="p-2.5 disabled:opacity-30"
            >
              <Plus size={15} />
            </button>
          </div>

          <button
            type="button"
            aria-label={`Xóa ${product.name}`}
            disabled={disabled}
            onClick={onRemove}
            className="rounded-full p-2.5 text-neutral-400 hover:bg-red-50 hover:text-red-500"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>
    </article>
  );
}