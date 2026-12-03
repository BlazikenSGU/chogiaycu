import type {
    CheckoutItem,
} from '../types/checkout.types';

export default function CheckoutOrderList({
    items,
}: {
    items: CheckoutItem[];
}) {
    return (
        <section>
            <h2 className="mb-4 text-lg font-bold">
                Sản phẩm đặt mua
            </h2>

            <div className="divide-y divide-neutral-100">
                {items.map(item => (
                    <article
                        key={item.id}
                        className="flex gap-4 py-4"
                    >
                        <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-neutral-100">
                            {item.imageUrl && (
                                <img
                                    src={item.imageUrl}
                                    alt={item.name}
                                    className="h-full w-full object-contain"
                                />
                            )}
                        </div>

                        <div className="min-w-0 flex-1">
                            <h3 className="font-semibold">
                                {item.name}
                            </h3>

                            <p className="mt-1 text-sm text-neutral-500">
                                Size {item.size}
                                {item.conditionPercent !== null &&
                                    ` · ${item.conditionPercent}%`}
                            </p>

                            <p className="mt-1 text-sm text-neutral-500">
                                Số lượng: {item.quantity}
                            </p>

                            <p className="mt-2 font-bold">
                                {item.subtotal.toLocaleString('vi-VN')} ₫
                            </p>
                        </div>
                    </article>
                ))}
            </div>
        </section>
    );
}