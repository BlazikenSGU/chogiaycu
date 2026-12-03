import {
    ClipboardCheck,
    Package,
    Truck,
    PackageCheck,
    Check,
} from 'lucide-react';

import type {
    OrderStatus,
} from '../types/order.types';

import {
    ORDER_STATUS_LABELS,
} from '../constants/order.constants';

const steps = [
    {
        status: 'CONFIRMED',
        label: 'Xác nhận',
        icon: ClipboardCheck,
    },
    {
        status: 'PROCESSING',
        label: 'Đóng gói',
        icon: Package,
    },
    {
        status: 'SHIPPING',
        label: 'Đang giao',
        icon: Truck,
    },
    {
        status: 'DELIVERED',
        label: 'Đã giao',
        icon: PackageCheck,
    },
];

export default function OrderStatusStepper({
    status,
}: {
    status: OrderStatus;
}) {
    if (status === 'CANCELLED') {
        return (
            <div className="rounded-2xl bg-red-50 p-5 text-center font-semibold text-red-700">
                Đơn hàng đã bị hủy
            </div>
        );
    }

    const activeIndex =
        status === 'COMPLETED'
            ? steps.length - 1
            : steps.findIndex(
                step => step.status === status,
            );

    return (
        <section className="py-6">
            <div className="flex">
                {steps.map((step, index) => {
                    const Icon = step.icon;
                    const active = index <= activeIndex;

                    return (
                        <div
                            key={step.status}
                            className="relative flex flex-1 flex-col items-center gap-3"
                        >
                            <Icon
                                size={29}
                                className={
                                    active
                                        ? 'text-black'
                                        : 'text-neutral-300'
                                }
                            />

                            <div className="relative flex w-full justify-center">
                                {index < steps.length - 1 && (
                                    <div className={`
                                        absolute left-1/2 top-2.5
                                        w-full border-t border-dashed
                                        ${
                                            index < activeIndex
                                                ? 'border-black'
                                                : 'border-neutral-300'
                                        }
                                    `} />
                                )}

                                <div className={`
                                    relative z-10 flex h-5 w-5
                                    items-center justify-center
                                    rounded-full text-white
                                    ${
                                        active
                                            ? 'bg-black'
                                            : 'bg-neutral-300'
                                    }
                                `}>
                                    <Check size={12} />
                                </div>
                            </div>

                            <span className="text-center text-xs">
                                {step.label}
                            </span>
                        </div>
                    );
                })}
            </div>

            <h3 className="mt-6 text-center font-bold">
                {ORDER_STATUS_LABELS[status]}
            </h3>
        </section>
    );
}