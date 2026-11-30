import { api } from '../api/baseApi';

export interface Module {
  id: number;
  name: string;
  code: string;
  description: string | null;
  icon: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ModuleListResponse {
  data: Module[];
}

export interface ModuleRequest {
  name: string;
  code: string;
  description: string | null;
  icon: string | null;
  sort_order: number;
  is_active: boolean;
}

function unwrapModule(response: { data?: Module } | Module): Module {
  return 'data' in response && response.data ? response.data : (response as Module);
}

export const moduleSlice = api.injectEndpoints({
  endpoints: (builder) => ({
    getModules: builder.query<ModuleListResponse, void>({
      query: () => 'modules',
      providesTags: ['modules'],
    }),
    getSingleModule: builder.query<Module, number>({
      query: (id) => `modules/${id}`,
      transformResponse: unwrapModule,
      providesTags: (_result, _error, id) => [{ type: 'modules', id }],
    }),
    createModule: builder.mutation<Module, ModuleRequest>({
      query: (body) => ({ url: 'modules', method: 'POST', body }),
      transformResponse: unwrapModule,
      invalidatesTags: ['modules'],
    }),
    updateModule: builder.mutation<Module, { id: number; data: ModuleRequest }>({
      query: ({ id, data }) => ({ url: `modules/${id}`, method: 'PUT', body: data }),
      transformResponse: unwrapModule,
      invalidatesTags: (_result, _error, { id }) => ['modules', { type: 'modules', id }],
    }),
    deleteModule: builder.mutation<void, number>({
      query: (id) => ({ url: `modules/${id}`, method: 'DELETE' }),
      invalidatesTags: (_result, _error, id) => ['modules', { type: 'modules', id }],
    }),
  }),
});

export const {
  useGetModulesQuery,
  useGetSingleModuleQuery,
  useCreateModuleMutation,
  useUpdateModuleMutation,
  useDeleteModuleMutation,
} = moduleSlice;
