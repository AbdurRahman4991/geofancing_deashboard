import { api } from '../api/baseApi';

export interface MealPricing {
  id: number;
  company_id: number;
  year: number;
  month: number;
  vip_price: string | number;
  normal_price: string | number;
  created_at?: string;
  updated_at?: string;
}

export interface MealPricingPage {
  current_page: number;
  data: MealPricing[];
  per_page: number;
  total: number;
  last_page: number;
}

export interface MealPricingListResponse { message?: string; data: MealPricingPage }
export interface MealPricingInput { year: number; month: number; vip_price: number; normal_price: number }

function unwrapMealPricing(response: { data?: MealPricing } | MealPricing): MealPricing {
  return 'data' in response && response.data ? response.data : response as MealPricing;
}

export const mealPricingService = api.injectEndpoints({
  endpoints: (builder) => ({
    getMealPricings: builder.query<MealPricingListResponse, { page?: number; per_page?: number } | void>({
      query: (params) => ({ url: 'meal-pricings', params: { page: params?.page, per_page: params?.per_page } }),
      providesTags: ['mealPricings'],
    }),
    getMealPricing: builder.query<MealPricing, number>({
      query: (id) => `meal-pricings/${id}`,
      transformResponse: unwrapMealPricing,
      providesTags: (_result, _error, id) => [{ type: 'mealPricings', id }],
    }),
    createMealPricing: builder.mutation<MealPricing, MealPricingInput>({
      query: (body) => ({ url: 'meal-pricings', method: 'POST', body }),
      transformResponse: unwrapMealPricing,
      invalidatesTags: ['mealPricings'],
    }),
    updateMealPricing: builder.mutation<MealPricing, { id: number; data: MealPricingInput }>({
      query: ({ id, data }) => ({ url: `meal-pricings/${id}`, method: 'PUT', body: data }),
      transformResponse: unwrapMealPricing,
      invalidatesTags: (_result, _error, { id }) => ['mealPricings', { type: 'mealPricings', id }],
    }),
    deleteMealPricing: builder.mutation<void, number>({
      query: (id) => ({ url: `meal-pricings/${id}`, method: 'DELETE' }),
      invalidatesTags: (_result, _error, id) => ['mealPricings', { type: 'mealPricings', id }],
    }),
  }),
});

export const { useGetMealPricingsQuery, useGetMealPricingQuery, useCreateMealPricingMutation, useUpdateMealPricingMutation, useDeleteMealPricingMutation } = mealPricingService;
