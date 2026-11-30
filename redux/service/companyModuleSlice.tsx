import { api } from '../api/baseApi';
import type { Module } from './moduleSlice';

export interface CompanyModuleCompany {
  id: number;
  company_name: string;
  email?: string;
  avatar_url?: string;
  media?: unknown[];
}

export interface CompanyModule {
  id: number;
  company_id: number;
  module_id: number;
  created_at: string;
  updated_at: string;
  company: CompanyModuleCompany | null;
  module: Module | null;
}

export interface CompanyModulePage {
  current_page: number;
  data: CompanyModule[];
  per_page: number;
  total: number;
  last_page: number;
}

export interface CompanyModuleListResponse {
  message: string;
  data: CompanyModulePage;
}

export interface CompanyModuleRequest {
  company_id: number;
  module_id: number;
}

export interface GetCompanyModulesParams {
  page?: number;
  per_page?: number;
  search?: string;
}

function unwrapCompanyModule(response: { data?: CompanyModule } | CompanyModule): CompanyModule {
  return 'data' in response && response.data ? response.data : (response as CompanyModule);
}

export const companyModuleSlice = api.injectEndpoints({
  endpoints: (builder) => ({
    getCompanyModules: builder.query<CompanyModuleListResponse, GetCompanyModulesParams | void>({
      query: (params) => ({
        url: 'company-modules',
        params: { page: params?.page, per_page: params?.per_page, search: params?.search },
      }),
      providesTags: ['companyModules'],
    }),
    getSingleCompanyModule: builder.query<CompanyModule, number>({
      query: (id) => `company-modules/${id}`,
      transformResponse: unwrapCompanyModule,
      providesTags: (_result, _error, id) => [{ type: 'companyModules', id }],
    }),
    createCompanyModule: builder.mutation<CompanyModule, CompanyModuleRequest>({
      query: (body) => ({ url: 'company-modules', method: 'POST', body }),
      transformResponse: unwrapCompanyModule,
      invalidatesTags: ['companyModules'],
    }),
    updateCompanyModule: builder.mutation<CompanyModule, { id: number; data: CompanyModuleRequest }>({
      query: ({ id, data }) => ({ url: `company-modules/${id}`, method: 'PUT', body: data }),
      transformResponse: unwrapCompanyModule,
      invalidatesTags: (_result, _error, { id }) => ['companyModules', { type: 'companyModules', id }],
    }),
    deleteCompanyModule: builder.mutation<void, number>({
      query: (id) => ({ url: `company-modules/${id}`, method: 'DELETE' }),
      invalidatesTags: (_result, _error, id) => ['companyModules', { type: 'companyModules', id }],
    }),
  }),
});

export const {
  useGetCompanyModulesQuery,
  useGetSingleCompanyModuleQuery,
  useCreateCompanyModuleMutation,
  useUpdateCompanyModuleMutation,
  useDeleteCompanyModuleMutation,
} = companyModuleSlice;
