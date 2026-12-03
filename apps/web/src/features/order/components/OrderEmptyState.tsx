import { ClipboardList } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function OrderEmptyState() {
    return (
        <div className="flex min-h-[400px] flex-col items-center justify-center px-5 text-center">
            <ClipboardList
                size={110}
                strokeWidth={0.8}
                className="mb-8 text-neutral-400"
            />

            <h2 className="text-lg font-bold">
                Bạn chưa có đơn hàng
            </h2>

            <p className="mt-2 text-sm text-neutral-500">
                Không có đơn hàng trong danh mục này.
            </p>

            <Link
                to="/"
                className="mt-6 rounded-full bg-black px-7 py-3 text-sm font-semibold text-white"
            >
                Tiếp tục mua sắm
            </Link>
        </div>
    );
}