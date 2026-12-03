import {
    useState,
} from 'react';

import type {
    FormEvent,
} from 'react';

import {
    useMutation,
} from '@tanstack/react-query';

import CheckoutDialog from './CheckoutDialog';

import {
    checkoutApi,
} from '../api/checkout.api';

import {
    notify,
} from '../../../lib/notify';

import type {
    Address,
    CreateAddressDto,
} from '../types/checkout.types';

interface Props {
    open: boolean;
    onClose: () => void;
    onCreated: (address: Address) => void;
}

const initialForm: CreateAddressDto = {
    label: '',
    recipientName: '',
    phone: '',
    province: '',
    ward: '',
    addressLine: '',
    isDefault: false,
};

const fields = [
    {
        key: 'label',
        label: 'Tên địa chỉ',
        placeholder: 'Nhà riêng, Văn phòng...',
        maxLength: 50,
    },
    {
        key: 'recipientName',
        label: 'Họ tên người nhận',
        placeholder: 'Nguyễn Văn A',
        maxLength: 100,
    },
    {
        key: 'phone',
        label: 'Số điện thoại',
        placeholder: '0901234567',
        maxLength: 12,
    },
    {
        key: 'province',
        label: 'Tỉnh / Thành phố',
        placeholder: 'TP. Hồ Chí Minh',
        maxLength: 100,
    },
    {
        key: 'ward',
        label: 'Phường / Xã',
        placeholder: 'Nhập phường hoặc xã',
        maxLength: 100,
    },
    {
        key: 'addressLine',
        label: 'Địa chỉ cụ thể',
        placeholder: 'Số nhà, tên đường',
        maxLength: 255,
    },
] as const;

export default function AddressFormModal({
    open,
    onClose,
    onCreated,
}: Props) {
    const [form, setForm] =
        useState<CreateAddressDto>(initialForm);

    const mutation = useMutation({
        mutationFn: checkoutApi.createAddress,

        onSuccess: (address) => {
            notify.success('Đã thêm địa chỉ');

            setForm(initialForm);

            onCreated(address);
        },

        onError: (error) => {
            notify.apiError(
                error,
                'Không thể thêm địa chỉ',
            );
        },
    });

    function submit(event: FormEvent) {
        event.preventDefault();

        if (mutation.isPending) return;

        if (!/^(0|\+84)[0-9]{9}$/.test(form.phone.trim())) {
            notify.warning(
                'Số điện thoại không hợp lệ',
            );

            return;
        }

        mutation.mutate({
            ...form,
            label: form.label.trim(),
            recipientName: form.recipientName.trim(),
            phone: form.phone.trim(),
            province: form.province.trim(),
            ward: form.ward.trim(),
            addressLine: form.addressLine.trim(),
        });
    }

    return (
        <CheckoutDialog
            open={open}
            title="Thêm địa chỉ mới"
            onClose={() => {
                if (!mutation.isPending) onClose();
            }}
        >
            <form
                onSubmit={submit}
                className="space-y-4"
            >
                {fields.map(field => (
                    <label
                        key={field.key}
                        className="block"
                    >
                        <span className="mb-2 block text-sm font-medium">
                            {field.label}
                        </span>

                        <input
                            required
                            type={
                                field.key === 'phone'
                                    ? 'tel'
                                    : 'text'
                            }
                            maxLength={field.maxLength}
                            value={form[field.key]}
                            placeholder={field.placeholder}
                            onChange={event =>
                                setForm(previous => ({
                                    ...previous,
                                    [field.key]:
                                        event.target.value,
                                }))
                            }
                            className="
                                w-full rounded-xl
                                border border-neutral-200
                                px-4 py-3
                                outline-none
                                focus:border-black
                            "
                        />
                    </label>
                ))}

                <label className="flex items-center gap-3 py-2">
                    <input
                        type="checkbox"
                        checked={form.isDefault}
                        onChange={event =>
                            setForm(previous => ({
                                ...previous,
                                isDefault:
                                    event.target.checked,
                            }))
                        }
                        className="h-5 w-5 accent-black"
                    />

                    Đặt làm địa chỉ mặc định
                </label>

                <button
                    type="submit"
                    disabled={mutation.isPending}
                    className="w-full rounded-full bg-black py-4 font-semibold text-white disabled:opacity-50"
                >
                    {mutation.isPending
                        ? 'Đang lưu...'
                        : 'Lưu địa chỉ'}
                </button>
            </form>
        </CheckoutDialog>
    );
}