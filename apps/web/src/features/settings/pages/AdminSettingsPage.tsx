import {
    useState,
    useEffect,
} from 'react';

import type { FormEvent } from 'react';

import {
    Landmark,
    Banknote,
    RefreshCw,
    RotateCcw,
    Save,
    Info,
} from 'lucide-react';

import {
    useQuery,
    useMutation,
    useQueryClient,
} from '@tanstack/react-query';

import { settingsApi } from '../api/settings.api';

import { BANKS } from '../constants/bank.constants';

import type {
    UpdatePaymentSettingsDto,
    QrTemplate,
} from '../types/settings.types';

import { useAuth } from '../../auth/hooks/useAuth';

import { notify } from '../../../lib/notify';

import {
    getApiErrorMessage,
} from '../../../lib/api-error';

const initialForm: UpdatePaymentSettingsDto = {
    bankTransferEnabled: false,
    bankBin: '',
    bankName: '',
    accountNumber: '',
    accountName: '',
    qrTemplate: 'compact2',
};

const inputClassName = `
    w-full rounded-xl border border-gray-200
    bg-gray-50 px-4 py-3 text-sm
    outline-none transition-colors
    focus:border-black
    disabled:cursor-not-allowed
    disabled:opacity-60
`;

export default function AdminSettingsPage() {
    const { user } = useAuth();

    const queryClient = useQueryClient();

    const [form, setForm] =
        useState<UpdatePaymentSettingsDto>(
            initialForm,
        );

    const queryKey = [
        'admin-payment-settings',
        user?.id,
    ];

    const query = useQuery({
        queryKey,

        queryFn:
            settingsApi.getPaymentSettings,

        enabled:
            Boolean(user?.id),

        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        refetchOnMount: 'always',
    });

    function resetForm() {
        if (!query.data) return;

        setForm({
            bankTransferEnabled:
                query.data.bankTransferEnabled,

            bankBin:
                query.data.bankBin,

            bankName:
                query.data.bankName,

            accountNumber:
                query.data.accountNumber,

            accountName:
                query.data.accountName,

            qrTemplate:
                query.data.qrTemplate,
        });
    }

    useEffect(() => {
        if (!query.data) return;

        setForm({
            bankTransferEnabled:
                query.data.bankTransferEnabled,

            bankBin: query.data.bankBin,
            bankName: query.data.bankName,
            accountNumber: query.data.accountNumber,
            accountName: query.data.accountName,
            qrTemplate: query.data.qrTemplate,
        });
    }, [query.data]);

    const mutation = useMutation({
        mutationFn:
            settingsApi.updatePaymentSettings,

        onSuccess: data => {
            queryClient.setQueryData(
                queryKey,
                data,
            );

            void queryClient.invalidateQueries({
                queryKey: ['payment-methods'],
            });

            notify.success(
                'Đã lưu cấu hình thanh toán',
            );
        },

        onError: error => {
            notify.error(
                getApiErrorMessage(error),
            );
        },
    });

    const saving = mutation.isPending;

    const configured =
        /^\d{6}$/.test(form.bankBin) &&
        Boolean(form.bankName.trim()) &&
        /^\d{1,34}$/.test(
            form.accountNumber.trim(),
        ) &&
        Boolean(form.accountName.trim());

    const hasChanges =
        Boolean(query.data) &&
        (
            form.bankTransferEnabled !==
                query.data?.bankTransferEnabled ||

            form.bankBin !==
                query.data?.bankBin ||

            form.bankName !==
                query.data?.bankName ||

            form.accountNumber !==
                query.data?.accountNumber ||

            form.accountName !==
                query.data?.accountName ||

            form.qrTemplate !==
                query.data?.qrTemplate
        );

    function updateField<
        K extends keyof UpdatePaymentSettingsDto,
    >(
        key: K,
        value: UpdatePaymentSettingsDto[K],
    ) {
        setForm(previous => ({
            ...previous,
            [key]: value,
        }));
    }

    function handleBankChange(bin: string) {
        const bank = BANKS.find(
            item => item.bin === bin,
        );

        setForm(previous => ({
            ...previous,
            bankBin: bank?.bin ?? '',
            bankName: bank?.name ?? '',
        }));
    }

    function handleSubmit(
        event: FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        if (
            saving ||
            !hasChanges ||
            query.isFetching
        ) return;

        if (
            form.bankTransferEnabled &&
            !configured
        ) {
            notify.error(
                'Vui lòng nhập đầy đủ thông tin ngân hàng',
            );

            return;
        }

        mutation.mutate({
            ...form,
            bankName: form.bankName.trim(),
            accountNumber: form.accountNumber.trim(),
            accountName: form.accountName.trim(),
        });
    }

    return (
        <div className="space-y-6">

            {/* Page Header */}
            <div>
                <p className="mb-1 text-xs font-medium uppercase tracking-widest text-gray-400">
                    Quản lý cửa hàng
                </p>

                <h1 className="text-2xl font-bold tracking-tight text-black">
                    Cài đặt
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                    Quản lý phương thức thanh toán
                    và tài khoản nhận tiền.
                </p>
            </div>

            {/* Bank Transfer */}
            <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">

                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 p-5">

                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-gray-100 p-3">
                            <Landmark size={20} />
                        </div>

                        <div>
                            <h2 className="font-semibold text-gray-900">
                                Chuyển khoản ngân hàng
                            </h2>

                            <p className="mt-1 text-xs text-gray-500">
                                Cấu hình thanh toán VietQR
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">

                        {query.data && (
                            <span
                                className={`rounded-full px-3 py-1 text-xs font-medium ${
                                    query.data.available
                                        ? 'bg-green-50 text-green-700'
                                        : 'bg-gray-100 text-gray-600'
                                }`}
                            >
                                {query.data.available
                                    ? 'Đang hoạt động'
                                    : query.data.configured
                                        ? 'Đã tắt'
                                        : 'Chưa cấu hình'}
                            </span>
                        )}

                        <button
                            type="button"
                            title="Tải lại"
                            aria-label="Tải lại cấu hình"
                            disabled={
                                query.isFetching ||
                                saving ||
                                hasChanges
                            }
                            onClick={() =>
                                void query.refetch()
                            }
                            className="rounded-xl border border-gray-200 p-2.5 hover:bg-gray-50 disabled:opacity-40"
                        >
                            <RefreshCw
                                size={17}
                                className={
                                    query.isFetching
                                        ? 'animate-spin'
                                        : ''
                                }
                            />
                        </button>
                    </div>
                </div>

                {query.isPending ? (
                    <div className="p-12 text-center text-sm text-gray-500">
                        Đang tải cấu hình...
                    </div>
                ) : query.isError ? (
                    <div className="m-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                        {getApiErrorMessage(query.error)}
                    </div>
                ) : (
                    <form onSubmit={handleSubmit}>

                        <div className="space-y-6 p-5">

                            <div className="flex items-start gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4">
                                <Info
                                    size={18}
                                    className="mt-0.5 shrink-0 text-gray-500"
                                />

                                <p className="text-sm text-gray-600">
                                    Khách hàng chỉ có thể chọn
                                    chuyển khoản khi tài khoản
                                    ngân hàng được cấu hình đầy đủ
                                    và phương thức đã được bật.
                                </p>
                            </div>

                            <fieldset
                                disabled={
                                    saving || query.isFetching
                                }
                                className="grid gap-5 md:grid-cols-2"
                            >

                                <div className="space-y-2">
                                    <label
                                        htmlFor="bank"
                                        className="text-sm font-medium"
                                    >
                                        Ngân hàng
                                    </label>

                                    <select
                                        id="bank"
                                        value={form.bankBin}
                                        onChange={event =>
                                            handleBankChange(
                                                event.target.value,
                                            )
                                        }
                                        className={inputClassName}
                                    >
                                        <option value="">
                                            Chọn ngân hàng
                                        </option>

                                        {form.bankBin &&
                                            !BANKS.some(
                                                bank =>
                                                    bank.bin ===
                                                    form.bankBin,
                                            ) && (
                                                <option value={form.bankBin}>
                                                    {form.bankName}
                                                </option>
                                            )}

                                        {BANKS.map(bank => (
                                            <option
                                                key={bank.bin}
                                                value={bank.bin}
                                            >
                                                {bank.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="space-y-2">
                                    <label
                                        htmlFor="bank-bin"
                                        className="text-sm font-medium"
                                    >
                                        Mã BIN
                                    </label>

                                    <input
                                        id="bank-bin"
                                        readOnly
                                        value={form.bankBin}
                                        placeholder="Tự động điền"
                                        className={`${inputClassName} text-gray-500`}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label
                                        htmlFor="account-number"
                                        className="text-sm font-medium"
                                    >
                                        Số tài khoản
                                    </label>

                                    <input
                                        id="account-number"
                                        type="text"
                                        inputMode="numeric"
                                        maxLength={34}
                                        value={form.accountNumber}
                                        onChange={event =>
                                            updateField(
                                                'accountNumber',
                                                event.target.value.replace(
                                                    /\D/g,
                                                    '',
                                                ),
                                            )
                                        }
                                        placeholder="Nhập số tài khoản"
                                        className={inputClassName}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label
                                        htmlFor="account-name"
                                        className="text-sm font-medium"
                                    >
                                        Tên chủ tài khoản
                                    </label>

                                    <input
                                        id="account-name"
                                        maxLength={150}
                                        value={form.accountName}
                                        onChange={event =>
                                            updateField(
                                                'accountName',
                                                event.target.value.toUpperCase(),
                                            )
                                        }
                                        placeholder="NGUYEN VAN A"
                                        className={inputClassName}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label
                                        htmlFor="qr-template"
                                        className="text-sm font-medium"
                                    >
                                        Mẫu mã QR
                                    </label>

                                    <select
                                        id="qr-template"
                                        value={form.qrTemplate}
                                        onChange={event =>
                                            updateField(
                                                'qrTemplate',
                                                event.target.value as QrTemplate,
                                            )
                                        }
                                        className={inputClassName}
                                    >
                                        <option value="compact2">
                                            Compact 2 — Mặc định
                                        </option>

                                        <option value="compact">
                                            Compact
                                        </option>

                                        <option value="qr_only">
                                            Chỉ mã QR
                                        </option>

                                        <option value="print">
                                            Mẫu in
                                        </option>
                                    </select>
                                </div>
                            </fieldset>

                            {/* Enable / Disable */}
                            <div className="flex items-center justify-between gap-4 rounded-xl border border-gray-200 p-4">

                                <div>
                                    <p className="text-sm font-semibold">
                                        Cho phép chuyển khoản
                                    </p>

                                    <p className="mt-1 text-xs text-gray-500">
                                        Bật hoặc tắt phương thức
                                        thanh toán ngân hàng.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    role="switch"
                                    aria-label="Cho phép chuyển khoản"
                                    aria-checked={
                                        form.bankTransferEnabled
                                    }
                                    disabled={
                                        saving ||
                                        query.isFetching ||
                                        (
                                            !configured &&
                                            !form.bankTransferEnabled
                                        )
                                    }
                                    onClick={() =>
                                        updateField(
                                            'bankTransferEnabled',
                                            !form.bankTransferEnabled,
                                        )
                                    }
                                    className={`relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                                        form.bankTransferEnabled
                                            ? 'bg-black'
                                            : 'bg-gray-300'
                                    }`}
                                >
                                    <span
                                        className={`absolute left-1 top-1 size-4 rounded-full bg-white transition-transform ${
                                            form.bankTransferEnabled
                                                ? 'translate-x-5'
                                                : 'translate-x-0'
                                        }`}
                                    />
                                </button>
                            </div>

                            {query.data?.updatedAt && (
                                <p className="text-xs text-gray-400">
                                    Cập nhật lần cuối:{' '}
                                    {new Date(
                                        query.data.updatedAt,
                                    ).toLocaleString('vi-VN')}
                                </p>
                            )}
                        </div>

                        {/* Form Actions */}
                        <div className="flex flex-wrap justify-end gap-3 border-t border-gray-100 px-5 py-4">

                            <button
                                type="button"
                                disabled={
                                    saving ||
                                    !hasChanges
                                }
                                onClick={resetForm}
                                className="flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium hover:bg-gray-50 disabled:opacity-40"
                            >
                                <RotateCcw size={16} />
                                Đặt lại
                            </button>

                            <button
                                type="submit"
                                disabled={
                                    saving ||
                                    query.isFetching ||
                                    !hasChanges ||
                                    (
                                        form.bankTransferEnabled &&
                                        !configured
                                    )
                                }
                                className="flex items-center gap-2 rounded-xl bg-black px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                {saving ? (
                                    <RefreshCw
                                        size={16}
                                        className="animate-spin"
                                    />
                                ) : (
                                    <Save size={16} />
                                )}

                                {saving
                                    ? 'Đang lưu...'
                                    : 'Lưu cài đặt'}
                            </button>
                        </div>
                    </form>
                )}
            </section>

            {/* COD */}
            <section className="rounded-2xl border border-gray-200 bg-white p-5">

                <div className="flex flex-wrap items-center justify-between gap-4">

                    <div className="flex items-center gap-3">

                        <div className="rounded-xl bg-gray-100 p-3">
                            <Banknote size={20} />
                        </div>

                        <div>
                            <h2 className="font-semibold">
                                Thanh toán khi nhận hàng
                            </h2>

                            <p className="mt-1 text-xs text-gray-500">
                                Cash on Delivery (COD)
                            </p>
                        </div>
                    </div>

                    <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                        Đang hoạt động
                    </span>
                </div>
            </section>
        </div>
    );
}