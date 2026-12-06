import { api } from '../api/baseApi';

export interface MenuModuleSummary {
  id: number;
  name: string;
  code: string;
  sort_order?: number;
}

export interface MenuParentSummary {
  id: number;
  name: string;
  code: string;
}

export interface Menu {
  id: number;
  module_id: number;
  name: string;
  code: string;
  icon: string | null;
  route: string | null;
  parent_id: number | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  module: MenuModuleSummary | null;
  parent: MenuParentSummary | null;
}

export interface MenuPaginationLink {
  url: string | null;
  label: string;
  page: number | null;
  active: boolean;
}

export interface MenuPage {
  current_page: number;
  data: Menu[];
  first_page_url: string | null;
  from: number | null;
  last_page: number;
  last_page_url: string | null;
  links: MenuPaginationLink[];
  next_page_url: string | null;
  path: string;
  per_page: number;
  prev_page_url: string | null;
  to: number | null;
  total: number;
}

export interface MenuListResponse {
  message: string;
  data: MenuPage;
}

export interface GetMenusParams {
  page?: number;
  per_page?: number;
  search?: string;
  module_id?: number;
}

export interface MenuRequest {
  module_id: number;
  name: string;
  code: string;
  icon: string | null;
  route: string | null;
  parent_id: number | null;
  sort_order: number;
  is_active: boolean;
}

function unwrapMenu(response: { data?: Menu } | Menu): Menu {
  return 'data' in response && response.data ? response.data : (response as Menu);
}

export const menuSlice = api.injectEndpoints({
  endpoints: (builder) => ({
    getMenus: builder.query<MenuListResponse, GetMenusParams | void>({
      query: (params) => ({
        url: 'menus',
        params: {
          page: params?.page,
          per_page: params?.per_page,
          search: params?.search,
          module_id: params?.module_id,
        },
      }),
      providesTags: ['menus'],
    }),
    getSingleMenu: builder.query<Menu, number>({
      query: (id) => `menus/${id}`,
      transformResponse: unwrapMenu,
      providesTags: (_result, _error, id) => [{ type: 'menus', id }],
    }),
    createMenu: builder.mutation<Menu, MenuRequest>({
      query: (body) => ({ url: 'menus', method: 'POST', body }),
      transformResponse: unwrapMenu,
      invalidatesTags: ['menus'],
    }),
    updateMenu: builder.mutation<Menu, { id: number; data: MenuRequest }>({
      query: ({ id, data }) => ({ url: `menus/${id}`, method: 'PUT', body: data }),
      transformResponse: unwrapMenu,
      invalidatesTags: (_result, _error, { id }) => ['menus', { type: 'menus', id }],
    }),
    deleteMenu: builder.mutation<void, number>({
      query: (id) => ({ url: `menus/${id}`, method: 'DELETE' }),
      invalidatesTags: (_result, _error, id) => ['menus', { type: 'menus', id }],
    }),
  }),
});

export const {
  useGetMenusQuery,
  useGetSingleMenuQuery,
  useCreateMenuMutation,
  useUpdateMenuMutation,
  useDeleteMenuMutation,
} = menuSlice;
