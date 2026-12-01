import type {
  Product,
} from '../types/product.types';

import {
  getPrimaryImage,
  getDiscountPercent,
  isProductAvailable,
} from '../utils/product.utils';

import ProductImage from './ProductImage';
import ProductPrice from './ProductPrice';

import {
  ShoppingBag,
  LoaderCircle,
} from 'lucide-react';

import {
  useAddToCart,
} from '../../cart/hooks/useAddToCart';

interface Props {
  product: Product;
  onQuickView: (slug: string) => void;
}

export default function ProductCard({
  product,
  onQuickView,
}: Props) {
  const primaryImage =
    getPrimaryImage(product.images);

  const discount = getDiscountPercent(
    product.price,
    product.originalPrice,
  );

  const {
    addToCart,
    isPending: isAddingToCart,
  } = useAddToCart();

  const available = isProductAvailable(product);

  function handleQuickView() {
    onQuickView(product.slug);
  }

  return (
    <article className="group min-w-0">

      {/* Product Image Container */}
      <div
        className="
          relative aspect-square w-full
          overflow-hidden rounded-[22px]
          bg-[#f3f3f3]
        "
      >

        {/* Quick View */}
        <button
          type="button"
          aria-label={`Xem nhanh ${product.name}`}
          onClick={handleQuickView}
          className="
            block h-full w-full
            cursor-pointer overflow-hidden
          "
        >
          <ProductImage
            src={primaryImage?.url}
            alt={primaryImage?.alt || product.name}
            className="
              h-full w-full object-contain p-4
              transition-transform duration-300
              group-hover:scale-105
            "
          />
        </button>

        {/* Condition Badge */}
        {product.conditionPercent !== null && (
          <span
            className="
              pointer-events-none absolute
              bottom-3 left-3
              rounded-full bg-white/95
              px-3 py-1
              text-[11px] font-semibold
            "
          >
            {product.conditionPercent}% New
          </span>
        )}

        {/* Discount Badge */}
        {discount > 0 && (
          <span
            className="
              pointer-events-none absolute
              right-3 top-3
              rounded-full bg-red-600
              px-2.5 py-1
              text-xs font-semibold text-white
            "
          >
            -{discount}%
          </span>
        )}

        {/* Add To Cart */}
        <button
          type="button"
          title="Thêm vào giỏ hàng"
          aria-label={`Thêm ${product.name} vào giỏ hàng`}
          disabled={!available || isAddingToCart}
          onClick={() => addToCart(product.id, 1)}
          className="
            absolute bottom-3 right-3 z-10
            flex h-9 w-9
            cursor-pointer items-center justify-center
            rounded-full bg-[#171717] text-white
            shadow-sm
            transition-all duration-200
            hover:bg-neutral-700
            active:scale-90
            disabled:cursor-not-allowed
            disabled:opacity-40
            md:h-10 md:w-10
          "
        >
          {isAddingToCart ? (
            <LoaderCircle
              size={17}
              className="animate-spin"
            />
          ) : (
            <ShoppingBag
              size={17}
              strokeWidth={1.8}
            />
          )}
        </button>
      </div>

      {/* Product Information */}
      <div className="pt-3">
        <p className="mb-1 text-xs text-neutral-500">
          {product.brand.name}
        </p>

        <h3 className="min-w-0 text-sm font-bold md:text-base">
          <button
            type="button"
            title={product.name}
            onClick={handleQuickView}
            className="
              block w-full cursor-pointer
              truncate text-left hover:underline
            "
          >
            {product.name}
          </button>
        </h3>

        <p className="mt-2 text-xs text-neutral-500">
          Size {product.size}
          {' · '}
          {product.category.name}
        </p>

        <div className="mt-2">
          <ProductPrice
            price={product.price}
            originalPrice={product.originalPrice}
          />
        </div>
      </div>
    </article>
  );
}