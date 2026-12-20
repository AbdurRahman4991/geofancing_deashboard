import { api } from '../api/baseApi';

export interface Warehouse {
  id: number;
  company_id: number;
  warehouse_name: string;
  address: string | null;
  phone: string | null;
  status: 'active' | 'inactive' | string;
  created_at: string;
  updated_at: string;
}
export interface WarehousePage { current_page: number; data: Warehouse[]; per_page: number; total: number; last_page: number }
export interface WarehousesResponse { message: string; data: WarehousePage }
export interface WarehouseInput { company_id: number; warehouse_name: string; address?: string | null; phone?: string | null; status: 'active' | 'inactive' }
export interface WarehouseParams { company_id: number | string; page?: number; per_page?: number }

const unwrap = (response: { data?: Warehouse } | Warehouse): Warehouse =>
  'data' in response && response.data ? response.data : response as Warehouse;

export const warehouseService = api.injectEndpoints({
  endpoints: (builder) => ({
    getWarehouses: builder.query<WarehousesResponse, WarehouseParams>({
      query: ({ company_id, page = 1, per_page = 10 }) => ({ url: 'warehouses', params: { company_id, page, per_page } }),
      providesTags: ['warehouses'],
    }),
    getWarehouse: builder.query<Warehouse, { id: number; company_id: number | string }>({
      query: ({ id, company_id }) => ({ url: `warehouses/${id}`, params: { company_id } }),
      transformResponse: unwrap,
      providesTags: (_result, _error, { id }) => [{ type: 'warehouses', id }],
    }),
    createWarehouse: builder.mutation<Warehouse, WarehouseInput>({
      query: (body) => ({ url: 'warehouses', method: 'POST', params: { company_id: body.company_id }, body }),
      transformResponse: unwrap,
      invalidatesTags: ['warehouses'],
    }),
    updateWarehouse: builder.mutation<Warehouse, { id: number; data: WarehouseInput }>({
      query: ({ id, data }) => ({ url: `warehouses/${id}`, method: 'PUT', params: { company_id: data.company_id }, body: data }),
      transformResponse: unwrap,
      invalidatesTags: (_result, _error, { id }) => ['warehouses', { type: 'warehouses', id }],
    }),
    deleteWarehouse: builder.mutation<{ message: string }, { id: number; company_id: number | string }>({
      query: ({ id, company_id }) => ({ url: `warehouses/${id}`, method: 'DELETE', params: { company_id } }),
      invalidatesTags: ['warehouses'],
    }),
  }),
});

export const { useGetWarehousesQuery, useGetWarehouseQuery, useCreateWarehouseMutation, useUpdateWarehouseMutation, useDeleteWarehouseMutation } = warehouseService;
