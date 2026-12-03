import { Layers3 } from 'lucide-react';

import type {
    Category,
} from '../types/category.types';

import CollectionCard
    from '../../../components/layout/CollectionCard';

import CollectionField
    from '../../../components/layout/CollectionField';

import CollectionActions
    from '../../../components/layout/CollectionActions';

interface Props {
    category: Category;
    formatDate: (value: string) => string;
    onEdit: (category: Category) => void;
    onDelete: (category: Category) => void;
}

export default function AdminCategoryCard({
    category,
    formatDate,
    onEdit,
    onDelete,
}: Props) {
    return (
        <CollectionCard
            actions={
                <CollectionActions
                    onEdit={() => onEdit(category)}
                    onDelete={() => onDelete(category)}
                    editLabel={`Chỉnh sửa ${category.name}`}
                    deleteLabel={`Xóa ${category.name}`}
                />
            }
        >
            <div className="flex size-10 items-center justify-center rounded-xl bg-gray-100">
                <Layers3
                    size={20}
                    className="text-gray-600"
                />
            </div>

            <h3 className="wrap-anywhere text-sm font-semibold text-gray-900">
                {category.name}
            </h3>

            <CollectionField label="Slug">
                {category.slug}
            </CollectionField>

            <CollectionField label="Mô tả">
                {category.description || '—'}
            </CollectionField>

            <CollectionField label="Ngày tạo">
                {formatDate(category.createdAt)}
            </CollectionField>

        </CollectionCard>
    );
}