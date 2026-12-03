import type { ReactNode } from 'react';

interface ResponsiveCollectionProps {
    desktop: ReactNode;
    mobile: ReactNode;
}

export default function ResponsiveCollection({
    desktop,
    mobile,
}: ResponsiveCollectionProps) {
    return (
        <>
            {/* Mobile & Tablet */}
            <div className="grid grid-cols-2 gap-3 p-3 lg:hidden">
                {mobile}
            </div>

            {/* Desktop */}
            <div className="hidden min-w-0 lg:block">
                {desktop}
            </div>
        </>
    );
}