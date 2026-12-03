import api from '../../../lib/api';

export interface CreateReviewDto {
    orderItemId: string;
    rating: number;
    comment?: string;
}

export const reviewApi = {
    async create(data: CreateReviewDto) {
        const response =
            await api.post('/reviews', data);

        return response.data;
    },
};