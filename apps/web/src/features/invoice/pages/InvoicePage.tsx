import {
    Link,
    useParams,
} from 'react-router-dom';

import {
    ArrowLeft,
    Printer,
} from 'lucide-react';

import {
    useOrder,
} from '../../order/hooks/useOrders';

import {
    formatMoney,
    formatOrderDate,
} from '../../order/constants/order.constants';

export default function InvoicePage() {
    const { orderId = '' } = useParams();

    const query = useOrder(orderId);

    if (query.isPending) {
        return <div className="p-8">Đang tải...</div>;
    }

    if (query.isError || !query.data) {
        return (
            <div className="p-8">
                Không tìm thấy đơn hàng
            </div>
        );
    }

    const order = query.data;
    const invoice = order.invoice;

    if (!invoice) {
        return (
            <div className="p-8 text-center">
                <h2 className="text-lg font-semibold">
                    Hóa đơn chưa được phát hành
                </h2>

                <p className="mt-2 text-sm text-neutral-500">
                    Hóa đơn sẽ được tạo sau khi thanh toán
                    được xác nhận.
                </p>

                <Link
                    to={`/orders/${order.id}`}
                    className="mt-5 inline-block rounded-full bg-black px-6 py-3 text-sm text-white"
                >
                    Quay lại đơn hàng
                </Link>
            </div>
        );
    }

    return (
        <main className="mx-auto max-w-4xl px-5 py-8">
            <div className="mb-6 flex items-center justify-between print:hidden">
                <Link
                    to={`/orders/${order.id}`}
                    className="flex items-center gap-2"
                >
                    <ArrowLeft size={20} />
                    Quay lại
                </Link>

                <button
                    onClick={() => window.print()}
                    className="flex items-center gap-2 rounded-full bg-black px-5 py-3 text-white"
                >
                    <Printer size={18} />
                    In / Lưu PDF
                </button>
            </div>

            <article className="border border-neutral-200 bg-white p-6 md:p-10 print:border-0 print:p-0">
                <header className="border-b pb-6">
                    <h1 className="text-3xl font-bold">
                        72MARKET
                    </h1>

                    <h2 className="mt-4 text-xl font-semibold">
                        PHIẾU THANH TOÁN
                    </h2>

                    <p className="mt-2 break-all text-sm">
                        {invoice.invoiceNumber}
                    </p>

                    <p className="mt-2 text-sm">
                        Ngày lập: {formatOrderDate(invoice.issuedAt)}
                    </p>
                </header>

                <section className="space-y-2 py-6 text-sm">
                    <p className="font-bold">
                        Thông tin khách hàng
                    </p>

                    <p>{order.recipient.name}</p>
                    <p>{order.recipient.phone}</p>

                    <p>
                        {[
                            order.recipient.addressLine,
                            order.recipient.ward,
                            order.recipient.province,
                        ].join(', ')}
                    </p>
                </section>

                <table className="w-full border-collapse text-sm">
                    <thead>
                        <tr className="border-y bg-neutral-50">
                            <th className="p-3 text-left">
                                Sản phẩm
                            </th>
                            <th>SL</th>
                            <th className="text-right">
                                Đơn giá
                            </th>
                            <th className="p-3 text-right">
                                Thành tiền
                            </th>
                        </tr>
                    </thead>

                    <tbody>
                        {order.items.map(item => (
                            <tr
                                key={item.id}
                                className="border-b"
                            >
                                <td className="p-3">
                                    {item.productName}
                                </td>

                                <td className="text-center">
                                    {item.quantity}
                                </td>

                                <td className="text-right">
                                    {formatMoney(item.unitPrice)}
                                </td>

                                <td className="p-3 text-right">
                                    {formatMoney(item.subtotal)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                <div className="ml-auto mt-8 max-w-sm space-y-3 text-sm">
                    <div className="flex justify-between">
                        <span>Tạm tính</span>
                        {formatMoney(order.subtotal)}
                    </div>

                    <div className="flex justify-between">
                        <span>Vận chuyển</span>
                        {formatMoney(order.shippingFee)}
                    </div>

                    <div className="flex justify-between">
                        <span>Giảm giá</span>
                        -{formatMoney(order.discountAmount)}
                    </div>

                    <div className="flex justify-between border-t pt-4 text-lg font-bold">
                        <span>Tổng cộng</span>
                        {formatMoney(invoice.totalAmount)}
                    </div>
                </div>

                <footer className="mt-12 border-t pt-6 text-center text-sm text-neutral-500">
                    <p>Cảm ơn bạn đã mua hàng tại 72Market.</p>
                    <p className="mt-2">
                        Chứng từ thanh toán nội bộ.
                    </p>
                </footer>
            </article>
        </main>
    );
}