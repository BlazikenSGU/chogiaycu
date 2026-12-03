import type { Brand } from '../types/brand.types';

import CollectionCard
    from '../../../components/layout/CollectionCard';

import CollectionField
    from '../../../components/layout/CollectionField';

import CollectionActions
    from '../../../components/layout/CollectionActions';

import BrandLogo from './BrandLogo';

interface Props {
    brand: Brand;
    formatDate: (value: string) => string;
    onEdit: (brand: Brand) => void;
    onDelete: (brand: Brand) => void;
}

export default function AdminBrandCard({
    brand,
    formatDate,
    onEdit,
    onDelete,
}: Props) {
    return (
        <CollectionCard
            media={
                <div className="flex aspect-square items-center justify-center bg-gray-50 p-4">
                    <BrandLogo
                        src={brand.logoUrl}
                        alt={brand.name}
                        className="h-full w-full object-contain"
                    />
                </div>
            }
            actions={
                <CollectionActions
                    onEdit={() => onEdit(brand)}
                    onDelete={() => onDelete(brand)}
                    editLabel={`Chỉnh sửa ${brand.name}`}
                    deleteLabel={`Xóa ${brand.name}`}
                />
            }
        >
            <h3 className="wrap-anywhere text-sm font-semibold text-gray-900">
                {brand.name}
            </h3>

            <CollectionField label="Slug">
                {brand.slug}
            </CollectionField>

            <CollectionField label="Ngày tạo">
                {formatDate(brand.createdAt)}
            </CollectionField>

        </CollectionCard>
    );
}