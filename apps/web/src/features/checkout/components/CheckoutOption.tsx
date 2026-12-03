import type {
    ReactNode,
} from 'react';

import {
    Circle,
    CircleDot,
} from 'lucide-react';

interface Props {
    title: string;
    description?: string;
    selected: boolean;
    disabled?: boolean;
    icon?: ReactNode;
    trailing?: ReactNode;
    onSelect: () => void;
}

export default function CheckoutOption({
    title,
    description,
    selected,
    disabled,
    icon,
    trailing,
    onSelect,
}: Props) {
    return (
        <button
            type="button"
            disabled={disabled}
            aria-pressed={selected}
            onClick={onSelect}
            className={`
                flex w-full items-center
                gap-4 rounded-2xl border p-4
                text-left transition-colors
                disabled:opacity-40
                ${
                    selected
                        ? 'border-black bg-neutral-50'
                        : 'border-neutral-200 hover:border-neutral-400'
                }
            `}
        >
            {icon && (
                <span className="shrink-0 rounded-full bg-neutral-100 p-3">
                    {icon}
                </span>
            )}

            <span className="min-w-0 flex-1">
                <span className="block font-semibold">
                    {title}
                </span>

                {description && (
                    <span className="mt-1 block text-sm text-neutral-500">
                        {description}
                    </span>
                )}
            </span>

            {trailing}

            {selected ? (
                <CircleDot
                    size={21}
                    className="shrink-0"
                />
            ) : (
                <Circle
                    size={21}
                    className="shrink-0 text-neutral-300"
                />
            )}
        </button>
    );
}