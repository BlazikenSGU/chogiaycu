import {
    ORDER_TABS,
} from '../constants/order.constants';

import type {
    OrderGroup,
} from '../types/order.types';

interface Props {
    value: OrderGroup;
    onChange: (value: OrderGroup) => void;
}

export default function OrderTabs({
    value,
    onChange,
}: Props) {
    return (
        <div
            role="tablist"
            className="flex border-b border-neutral-200"
        >
            {ORDER_TABS.map(tab => (
                <button
                    key={tab.value}
                    type="button"
                    role="tab"
                    aria-selected={value === tab.value}
                    onClick={() => onChange(tab.value)}
                    className={`
                        flex-1 border-b-[3px]
                        px-2 py-4 text-sm font-semibold
                        ${
                            value === tab.value
                                ? 'border-black text-black'
                                : 'border-transparent text-neutral-400'
                        }
                    `}
                >
                    {tab.label}
                </button>
            ))}
        </div>
    );
}