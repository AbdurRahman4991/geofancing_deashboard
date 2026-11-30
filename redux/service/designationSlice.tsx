import { api } from '../api/baseApi';

export interface DesignationCompany {
  id: number;
  company_name: string;
  avatar_url?: string;
  media?: unknown[];
}

export interface Designation {
  id: number;
  company_id: number;
  name: string;
  description: string | null;
  status: string;
  created_at: string;
  updated_at: string;
  company: DesignationCompany | null;
}

export interface DesignationPage {
  current_page: number;
  data: Designation[];
  per_page: number;
  total: number;
  last_page: number;
}

export interface DesignationListResponse {
  message: string;
  data: DesignationPage;
}

export interface DesignationQueryParams {
  page?: number;
  per_page?: number;
  search?: string;
  company_id?: number;
  status?: string;
}

export interface DesignationRequest {
  company_id: number;
  name: string;
  description: string | null;
  status: 'active' | 'inactive';
}

function unwrapDesignation(response: { data?: Designation } | Designation): Designation {
  return 'data' in response && response.data ? response.data : (response as Designation);
}

export const designationSlice = api.injectEndpoints({
  endpoints: (builder) => ({
    getDesignations: builder.query<DesignationListResponse, DesignationQueryParams | void>({
      query: (params) => ({
        url: 'designations',
        params: { page: params?.page, per_page: params?.per_page, search: params?.search, company_id: params?.company_id, status: params?.status },
      }),
      providesTags: ['designations'],
    }),
    getSingleDesignation: builder.query<Designation, number>({
      query: (id) => `designations/${id}`,
      transformResponse: unwrapDesignation,
      providesTags: (_result, _error, id) => [{ type: 'designations', id }],
    }),
    createDesignation: builder.mutation<Designation, DesignationRequest>({
      query: (body) => ({ url: 'designations', method: 'POST', body }),
      transformResponse: unwrapDesignation,
      invalidatesTags: ['designations'],
    }),
    updateDesignation: builder.mutation<Designation, { id: number; data: DesignationRequest }>({
      query: ({ id, data }) => ({ url: `designations/${id}`, method: 'PUT', body: data }),
      transformResponse: unwrapDesignation,
      invalidatesTags: (_result, _error, { id }) => ['designations', { type: 'designations', id }],
    }),
    deleteDesignation: builder.mutation<void, number>({
      query: (id) => ({ url: `designations/${id}`, method: 'DELETE' }),
      invalidatesTags: (_result, _error, id) => ['designations', { type: 'designations', id }],
    }),
  }),
});

export const {
  useGetDesignationsQuery,
  useGetSingleDesignationQuery,
  useCreateDesignationMutation,
  useUpdateDesignationMutation,
  useDeleteDesignationMutation,
} = designationSlice;
