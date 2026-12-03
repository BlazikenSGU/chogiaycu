import { useState } from 'react';

import {
    useMutation,
    useQueryClient,
} from '@tanstack/react-query';

import CheckoutDialog from '../../checkout/components/CheckoutDialog';

import StarRating from './StarRating';

import { reviewApi } from '../api/review.api';

import {
    orderKeys,
} from '../../order/hooks/useOrders';

import {
    formatMoney,
} from '../../order/constants/order.constants';

import type {
    OrderItem,
} from '../../order/types/order.types';

import { notify } from '../../../lib/notify';

interface Props {
    item: OrderItem;
    onClose: () => void;
}

export default function LeaveReviewModal({
    item,
    onClose,
}: Props) {
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');

    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: reviewApi.create,

        onSuccess: () => {
            notify.success('Cảm ơn bạn đã đánh giá');

            void queryClient.invalidateQueries({
                queryKey: orderKeys.all,
            });

            onClose();
        },

        onError: error => {
            notify.apiError(
                error,
                'Không thể gửi đánh giá',
            );
        },
    });

    return (
        <CheckoutDialog
            open
            title="Đánh giá sản phẩm"
            onClose={() => {
                if (!mutation.isPending) onClose();
            }}
            footer={
                <div className="flex gap-3">
                    <button
                        type="button"
                        disabled={mutation.isPending}
                        onClick={onClose}
                        className="flex-1 rounded-full bg-neutral-100 py-4 font-semibold"
                    >
                        Hủy
                    </button>

                    <button
                        type="button"
                        disabled={
                            rating === 0 ||
                            mutation.isPending
                        }
                        onClick={() => mutation.mutate({
                            orderItemId: item.id,
                            rating,
                            comment: comment.trim() || undefined,
                        })}
                        className="flex-1 rounded-full bg-black py-4 font-semibold text-white disabled:opacity-40"
                    >
                        {mutation.isPending
                            ? 'Đang gửi...'
                            : 'Gửi đánh giá'}
                    </button>
                </div>
            }
        >
            <div className="flex gap-4 border-b border-neutral-100 pb-6">
                {item.productImageUrl && (
                    <img
                        src={item.productImageUrl}
                        alt={item.productName}
                        className="h-24 w-24 rounded-2xl bg-neutral-100 object-contain"
                    />
                )}

                <div>
                    <h3 className="font-bold">
                        {item.productName}
                    </h3>

                    <p className="mt-2 text-sm text-neutral-500">
                        Size {item.size}
                    </p>

                    <p className="mt-2 font-semibold">
                        {formatMoney(item.subtotal)}
                    </p>
                </div>
            </div>

            <div className="py-7 text-center">
                <h3 className="text-lg font-bold">
                    Bạn thấy sản phẩm thế nào?
                </h3>

                <p className="mb-6 mt-2 text-sm text-neutral-500">
                    Chia sẻ trải nghiệm mua hàng của bạn.
                </p>

                <StarRating
                    value={rating}
                    onChange={setRating}
                    disabled={mutation.isPending}
                />

                <textarea
                    rows={4}
                    maxLength={2000}
                    value={comment}
                    onChange={event =>
                        setComment(event.target.value)
                    }
                    placeholder="Nhập nội dung đánh giá..."
                    className="mt-6 w-full rounded-2xl border border-neutral-200 p-4 text-left outline-none focus:border-black"
                />
            </div>
        </CheckoutDialog>
    );
}