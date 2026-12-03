import {
    Pencil,
    Trash2,
} from 'lucide-react';

interface CollectionActionsProps {
    onEdit?: () => void;
    onDelete?: () => void;
    disabled?: boolean;
    editLabel?: string;
    deleteLabel?: string;
}

export default function CollectionActions({
    onEdit,
    onDelete,
    disabled = false,
    editLabel = 'Chỉnh sửa',
    deleteLabel = 'Xóa',
}: CollectionActionsProps) {
    return (
        <div className="flex items-center gap-2 lg:justify-end">

            {onEdit && (
                <button
                    type="button"
                    disabled={disabled}
                    onClick={onEdit}
                    title={editLabel}
                    aria-label={editLabel}
                    className="flex min-h-10 min-w-10 flex-1 items-center justify-center rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:border-black hover:bg-gray-100 hover:text-black disabled:opacity-50 lg:flex-none"
                >
                    <Pencil size={16} />
                </button>
            )}

            {onDelete && (
                <button
                    type="button"
                    disabled={disabled}
                    onClick={onDelete}
                    title={deleteLabel}
                    aria-label={deleteLabel}
                    className="flex min-h-10 min-w-10 flex-1 items-center justify-center rounded-lg border border-red-200 p-2 text-red-500 transition hover:border-red-500 hover:bg-red-50 disabled:opacity-50 lg:flex-none"
                >
                    <Trash2 size={16} />
                </button>
            )}

        </div>
    );
}