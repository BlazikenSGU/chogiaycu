import type { ReactNode } from 'react';

interface CollectionFieldProps {
    label: string;
    children: ReactNode;
}

export default function CollectionField({
    label,
    children,
}: CollectionFieldProps) {
    return (
        <div className="min-w-0 space-y-1">
            <p className="text-[11px] font-medium text-gray-400">
                {label}
            </p>

            <div className="wrap-anywhere text-xs font-medium text-gray-700 sm:text-sm">
                {children}
            </div>
        </div>
    );
}