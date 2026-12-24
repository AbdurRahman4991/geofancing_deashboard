import { api } from '../api/baseApi';

export interface MealMenu {
  id: number;
  company_id: number;
  meal_type_id: number;
  menu_date: string;
  description: string;
  price: number | string | null;
  status: 'active' | 'inactive';
  meal_type?: { id: number; name: string } | null;
  mealType?: { id: number; name: string } | null;
  created_at?: string;
  updated_at?: string;
}

export interface MealMenuPage { current_page: number; data: MealMenu[]; per_page: number; total: number; last_page: number }
export interface MealMenuListResponse { message?: string; data: MealMenuPage }
export interface MealMenuInput { meal_type_id: number; menu_date: string; description: string; price?: number | null; status?: 'active' | 'inactive' }
export interface MealMenuParams { page?: number; per_page?: number; search?: string; meal_type_id?: number; menu_date?: string; status?: 'active' | 'inactive' }

function unwrapMealMenu(response: { data?: MealMenu } | MealMenu): MealMenu {
  return 'data' in response && response.data ? response.data : (response as MealMenu);
}

export const mealMenuService = api.injectEndpoints({
  endpoints: (builder) => ({
    getMealMenus: builder.query<MealMenuListResponse, MealMenuParams | void>({
      query: (params) => ({ url: 'meal-menus', params: { page: params?.page, per_page: params?.per_page, search: params?.search, meal_type_id: params?.meal_type_id, menu_date: params?.menu_date, status: params?.status } }),
      providesTags: ['mealMenus'],
    }),
    getMealMenu: builder.query<MealMenu, number>({ query: (id) => `meal-menus/${id}`, transformResponse: unwrapMealMenu, providesTags: (_result, _error, id) => [{ type: 'mealMenus', id }] }),
    createMealMenu: builder.mutation<MealMenu, MealMenuInput>({ query: (body) => ({ url: 'meal-menus', method: 'POST', body }), transformResponse: unwrapMealMenu, invalidatesTags: ['mealMenus'] }),
    updateMealMenu: builder.mutation<MealMenu, { id: number; data: MealMenuInput }>({ query: ({ id, data }) => ({ url: `meal-menus/${id}`, method: 'PUT', body: data }), transformResponse: unwrapMealMenu, invalidatesTags: (_result, _error, { id }) => ['mealMenus', { type: 'mealMenus', id }] }),
    deleteMealMenu: builder.mutation<void, number>({ query: (id) => ({ url: `meal-menus/${id}`, method: 'DELETE' }), invalidatesTags: (_result, _error, id) => ['mealMenus', { type: 'mealMenus', id }] }),
  }),
});

export const { useGetMealMenusQuery, useGetMealMenuQuery, useCreateMealMenuMutation, useUpdateMealMenuMutation, useDeleteMealMenuMutation } = mealMenuService;
