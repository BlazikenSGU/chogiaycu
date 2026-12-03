import type { ReactNode } from 'react';

interface CollectionCardProps {
    children: ReactNode;
    media?: ReactNode;
    actions?: ReactNode;
}

export default function CollectionCard({
    children,
    media,
    actions,
}: CollectionCardProps) {
    return (
        <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white">

            {media && (
                <div className="overflow-hidden border-b border-gray-100">
                    {media}
                </div>
            )}

            <div className="flex min-w-0 flex-1 flex-col gap-3 p-3">
                {children}
            </div>

            {actions && (
                <div className="mt-auto border-t border-gray-100 p-2.5">
                    {actions}
                </div>
            )}

        </article>
    );
}