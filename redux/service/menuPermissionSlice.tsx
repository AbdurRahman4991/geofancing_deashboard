import { api } from '../api/baseApi';
import type { Menu } from './menuSlice';

export interface PermissionSummary {
  id: number;
  name: string;
  guard_name?: string;
}

export interface MenuPermission {
  id: number;
  menu_id: number | string;
  permission_id: number | string;
  created_at: string;
  updated_at: string;
  menu: Menu | null;
  permission: PermissionSummary | null;
}

export interface MenuPermissionRequest {
  menu_id: number;
  permission_id: number;
}

export interface MenuPermissionListResponse {
  message?: string;
  data: MenuPermission[] | { data: MenuPermission[]; current_page?: number; per_page?: number; total?: number; last_page?: number };
}

function unwrapMenuPermission(response: { data?: MenuPermission } | MenuPermission): MenuPermission {
  return 'data' in response && response.data ? response.data : (response as MenuPermission);
}

export const menuPermissionSlice = api.injectEndpoints({
  endpoints: (builder) => ({
    getMenuPermissions: builder.query<MenuPermissionListResponse, { page?: number; per_page?: number } | void>({
      query: (params) => ({ url: 'menu-permissions', params: { page: params?.page, per_page: params?.per_page } }),
      providesTags: ['menuPermissions'],
    }),
    getSingleMenuPermission: builder.query<MenuPermission, number>({
      query: (id) => `menu-permissions/${id}`,
      transformResponse: unwrapMenuPermission,
      providesTags: (_result, _error, id) => [{ type: 'menuPermissions', id }],
    }),
    createMenuPermission: builder.mutation<MenuPermission, MenuPermissionRequest>({
      query: (body) => ({ url: 'menu-permissions', method: 'POST', body }),
      transformResponse: unwrapMenuPermission,
      invalidatesTags: ['menuPermissions'],
    }),
    updateMenuPermission: builder.mutation<MenuPermission, { id: number; data: MenuPermissionRequest }>({
      query: ({ id, data }) => ({ url: `menu-permissions/${id}`, method: 'PUT', body: data }),
      transformResponse: unwrapMenuPermission,
      invalidatesTags: (_result, _error, { id }) => ['menuPermissions', { type: 'menuPermissions', id }],
    }),
    deleteMenuPermission: builder.mutation<void, number>({
      query: (id) => ({ url: `menu-permissions/${id}`, method: 'DELETE' }),
      invalidatesTags: (_result, _error, id) => ['menuPermissions', { type: 'menuPermissions', id }],
    }),
  }),
});

export const {
  useGetMenuPermissionsQuery,
  useGetSingleMenuPermissionQuery,
  useCreateMenuPermissionMutation,
  useUpdateMenuPermissionMutation,
  useDeleteMenuPermissionMutation,
} = menuPermissionSlice;
