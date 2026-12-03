import {
    MapPin,
    Plus,
} from 'lucide-react';

import CheckoutDialog from './CheckoutDialog';
import CheckoutOption from './CheckoutOption';

import type {
    Address,
} from '../types/checkout.types';

interface Props {
    open: boolean;
    addresses: Address[];
    selectedId?: string;
    onClose: () => void;
    onSelect: (id: string) => void;
    onAdd: () => void;
}

export default function ShippingAddressModal({
    open,
    addresses,
    selectedId,
    onClose,
    onSelect,
    onAdd,
}: Props) {
    return (
        <CheckoutDialog
            open={open}
            title="Địa chỉ giao hàng"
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
                {addresses.map(address => (
                    <CheckoutOption
                        key={address.id}
                        title={
                            address.label +
                            (address.isDefault
                                ? ' · Mặc định'
                                : '')
                        }
                        description={[
                            address.recipientName,
                            address.phone,
                            address.addressLine,
                            address.ward,
                            address.province,
                        ].join(' · ')}
                        icon={<MapPin size={20} />}
                        selected={
                            selectedId === address.id
                        }
                        onSelect={() =>
                            onSelect(address.id)
                        }
                    />
                ))}

                <button
                    type="button"
                    onClick={onAdd}
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-dashed border-neutral-400 py-4 font-medium"
                >
                    <Plus size={18} />
                    Thêm địa chỉ mới
                </button>
            </div>
        </CheckoutDialog>
    );
}