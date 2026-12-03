import {
    Truck,
} from 'lucide-react';

import CheckoutDialog from './CheckoutDialog';
import CheckoutOption from './CheckoutOption';

import type {
    ShippingMethod,
} from '../types/checkout.types';

interface Props {
    open: boolean;
    methods: ShippingMethod[];
    selectedId?: string;
    onClose: () => void;
    onSelect: (id: string) => void;
}

export default function ShippingMethodModal({
    open,
    methods,
    selectedId,
    onClose,
    onSelect,
}: Props) {
    return (
        <CheckoutDialog
            open={open}
            title="Phương thức vận chuyển"
            onClose={onClose}
            footer={
                <button
                    type="button"
                    onClick={onClose}
                    className="w-full rounded-full bg-black py-4 font-semibold text-white"
                >
                    Xong
                </button>
            }
        >
            <div className="space-y-3">
                {methods.map(method => (
                    <CheckoutOption
                        key={method.id}
                        title={method.name}
                        description={[
                            method.estimatedDays,
                            method.description,
                        ].filter(Boolean).join(' · ')}
                        selected={
                            method.id === selectedId
                        }
                        icon={<Truck size={20} />}
                        trailing={
                            <strong className="text-sm">
                                {method.fee.toLocaleString('vi-VN')} ₫
                            </strong>
                        }
                        onSelect={() =>
                            onSelect(method.id)
                        }
                    />
                ))}

                {methods.length === 0 && (
                    <p className="text-sm text-neutral-500">
                        Chưa có phương thức vận chuyển.
                    </p>
                )}
            </div>
        </CheckoutDialog>
    );
}