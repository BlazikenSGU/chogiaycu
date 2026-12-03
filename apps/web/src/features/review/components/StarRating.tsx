import { Star } from 'lucide-react';

interface Props {
    value: number;
    onChange: (value: number) => void;
    disabled?: boolean;
}

export default function StarRating({
    value,
    onChange,
    disabled,
}: Props) {
    return (
        <div className="flex justify-center gap-4">
            {[1, 2, 3, 4, 5].map(star => (
                <button
                    key={star}
                    type="button"
                    disabled={disabled}
                    aria-label={`${star} sao`}
                    aria-pressed={value === star}
                    onClick={() => onChange(star)}
                    className="transition-transform hover:scale-110"
                >
                    <Star
                        size={30}
                        fill={
                            star <= value
                                ? 'currentColor'
                                : 'none'
                        }
                    />
                </button>
            ))}
        </div>
    );
}