import { ImageOff } from 'lucide-react';

import type { Product } from '../types/product.types';

import {
    formatPrice,
    statusLabels,
    statusClasses,
} from '../constants/product.constants';

import CollectionCard
    from '../../../components/layout/CollectionCard';

import CollectionField
    from '../../../components/layout/CollectionField';

import CollectionActions
    from '../../../components/layout/CollectionActions';

interface Props {
    product: Product;
    deleting?: boolean;
    onEdit: (product: Product) => void;
    onDelete: (product: Product) => void;
}

export default function AdminProductCard({
    product,
    deleting = false,
    onEdit,
    onDelete,
}: Props) {
    const image =
        product.images.find(item => item.isPrimary)
        ?? product.images[0];

    return (
        <CollectionCard
            media={
                <div className="flex aspect-square w-full items-center justify-center bg-gray-50">
                    {image ? (
                        <img
                            src={image.url}
                            alt={image.alt ?? product.name}
                            loading="lazy"
                            className="h-full w-full object-cover"
                        />
                    ) : (
                        <ImageOff
                            size={32}
                            className="text-gray-300"
                        />
                    )}
                </div>
            }
            actions={
                <CollectionActions
                    disabled={deleting}
                    onEdit={() => onEdit(product)}
                    onDelete={() => onDelete(product)}
                    editLabel={`Chỉnh sửa ${product.name}`}
                    deleteLabel={`Xóa ${product.name}`}
                />
            }
        >
            <div className="space-y-1">
                <h3 className="wrap-anywhere text-sm font-semibold text-gray-900">
                    {product.name}
                </h3>

                <p className="wrap-anywhere text-xs text-gray-500">
                    {product.category.name}
                </p>
            </div>

            <CollectionField label="Thương hiệu">
                {product.brand.name}
            </CollectionField>

            <CollectionField label="Giá bán">
                <span className="text-sm font-bold text-gray-900">
                    {formatPrice(product.price)}
                </span>
            </CollectionField>

            <div className="grid grid-cols-2 gap-2">
                <CollectionField label="Size">
                    {product.size}
                </CollectionField>

                <CollectionField label="Kho">
                    {product.stock}
                </CollectionField>
            </div>

            <div>
                <span
                    className={`inline-flex max-w-full rounded-lg px-2 py-1 text-xs font-medium ${statusClasses[product.status]}`}
                >
                    {statusLabels[product.status]}
                </span>
            </div>

        </CollectionCard>
    );
}