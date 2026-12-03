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
        <div className="min-w-0 w-full">

            {/* Mobile & Tablet */}
            <div className="grid min-w-0 grid-cols-2 gap-2 p-2 sm:gap-3 sm:p-4 lg:hidden">
                {mobile}
            </div>

            {/* Desktop */}
            <div className="hidden min-w-0 lg:block">
                {desktop}
            </div>

        </div>
    );
}