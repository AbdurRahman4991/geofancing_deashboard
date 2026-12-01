import { api } from '../api/baseApi';

export interface DivisionCompany {
  id: number;
  company_name: string;
  avatar_url: string;
  media: unknown[];
}

export interface Division {
  id: number;
  company_id: number;
  name: string;
  description: string | null;
  status: string;
  created_at: string;
  updated_at: string;
  company: DivisionCompany | null;
}

export interface DivisionListResponse {
  message: string;
  data: {
    current_page: number;
    data: Division[];
    first_page_url: string | null;
    from: number | null;
    last_page: number;
    last_page_url: string | null;
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number | null;
    total: number;
  };
}

export interface DivisionRequest {
  company_id: number;
  name: string;
  description: string | null;
  status: string;
}

function unwrapDivision(response: { data?: Division } | Division): Division {
  return 'data' in response && response.data ? response.data : (response as Division);
}

export const divisionService = api.injectEndpoints({
  endpoints: (builder) => ({
    getDivisions: builder.query<DivisionListResponse, { page?: number; per_page?: number } | void>({
      query: (params) => ({ url: 'divisions', params: params || undefined }),
      providesTags: ['divisions'],
    }),
    getSingleDivision: builder.query<Division, number>({
      query: (id) => `divisions/${id}`,
      transformResponse: unwrapDivision,
      providesTags: (_result, _error, id) => [{ type: 'divisions', id }],
    }),
    createDivision: builder.mutation<Division, DivisionRequest>({
      query: (body) => ({ url: 'divisions', method: 'POST', body }),
      transformResponse: unwrapDivision,
      invalidatesTags: ['divisions'],
    }),
    updateDivision: builder.mutation<Division, { id: number; data: DivisionRequest }>({
      query: ({ id, data }) => ({ url: `divisions/${id}`, method: 'PUT', body: data }),
      transformResponse: unwrapDivision,
      invalidatesTags: (_result, _error, { id }) => ['divisions', { type: 'divisions', id }],
    }),
    deleteDivision: builder.mutation<void, number>({
      query: (id) => ({ url: `divisions/${id}`, method: 'DELETE' }),
      invalidatesTags: (_result, _error, id) => ['divisions', { type: 'divisions', id }],
    }),
  }),
});

export const {
  useGetDivisionsQuery,
  useGetSingleDivisionQuery,
  useCreateDivisionMutation,
  useUpdateDivisionMutation,
  useDeleteDivisionMutation,
} = divisionService;
