import { api } from '../api/baseApi';

export interface MealType {
  id: number;
  company_id: number;
  name: string;
  description: string | null;
  status: 'active' | 'inactive';
  created_at?: string;
  updated_at?: string;
}

export interface MealTypePage {
  current_page: number;
  data: MealType[];
  per_page: number;
  total: number;
  last_page: number;
}

export interface MealTypeListResponse { message?: string; data: MealTypePage }
export interface MealTypeInput { name: string; description?: string | null; status?: 'active' | 'inactive' }
export interface MealTypeParams { page?: number; per_page?: number; search?: string; status?: 'active' | 'inactive' }

function unwrapMealType(response: { data?: MealType } | MealType): MealType {
  return 'data' in response && response.data ? response.data : (response as MealType);
}

export const mealTypeService = api.injectEndpoints({
  endpoints: (builder) => ({
    getMealTypes: builder.query<MealTypeListResponse, MealTypeParams | void>({
      query: (params) => ({ url: 'meal-types', params: { page: params?.page, per_page: params?.per_page, search: params?.search, status: params?.status } }),
      providesTags: ['mealTypes'],
    }),
    getMealType: builder.query<MealType, number>({ query: (id) => `meal-types/${id}`, transformResponse: unwrapMealType, providesTags: (_result, _error, id) => [{ type: 'mealTypes', id }] }),
    createMealType: builder.mutation<MealType, MealTypeInput>({ query: (body) => ({ url: 'meal-types', method: 'POST', body }), transformResponse: unwrapMealType, invalidatesTags: ['mealTypes'] }),
    updateMealType: builder.mutation<MealType, { id: number; data: MealTypeInput }>({ query: ({ id, data }) => ({ url: `meal-types/${id}`, method: 'PUT', body: data }), transformResponse: unwrapMealType, invalidatesTags: (_result, _error, { id }) => ['mealTypes', { type: 'mealTypes', id }] }),
    deleteMealType: builder.mutation<void, number>({ query: (id) => ({ url: `meal-types/${id}`, method: 'DELETE' }), invalidatesTags: (_result, _error, id) => ['mealTypes', { type: 'mealTypes', id }] }),
  }),
});

export const { useGetMealTypesQuery, useGetMealTypeQuery, useCreateMealTypeMutation, useUpdateMealTypeMutation, useDeleteMealTypeMutation } = mealTypeService;
