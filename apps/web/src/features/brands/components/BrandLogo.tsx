import type { SyntheticEvent } from 'react';

interface BrandLogoProps {
    src?: string | null;
    alt: string;
    className?: string;
}

const FALLBACK_LOGO = '/images/image-not-available.png';

export default function BrandLogo({
    src,
    alt,
    className,
}: BrandLogoProps) {
    const imageSrc = src?.trim() || FALLBACK_LOGO;

    function handleImageError(
        event: SyntheticEvent<HTMLImageElement>,
    ) {
        const image = event.currentTarget;

        if (image.getAttribute('src') !== FALLBACK_LOGO) {
            image.src = FALLBACK_LOGO;
        }
    }

    return (
        <img
            key={imageSrc}
            src={imageSrc}
            alt={alt}
            className={className}
            onError={handleImageError}
        />
    );
}