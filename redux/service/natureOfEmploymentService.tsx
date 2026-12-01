import { api } from '../api/baseApi';

export interface NatureOfEmploymentCompany {
  id: number;
  company_name: string;
  avatar_url: string;
  media: unknown[];
}

export interface NatureOfEmployment {
  id: number;
  company_id: number;
  name: string;
  description: string | null;
  status: string;
  created_at: string;
  updated_at: string;
  company: NatureOfEmploymentCompany | null;
}

export interface NatureOfEmploymentListResponse {
  message: string;
  data: {
    current_page: number;
    data: NatureOfEmployment[];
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

export interface NatureOfEmploymentRequest {
  company_id: number;
  name: string;
  description: string | null;
  status: string;
}

function unwrapNatureOfEmployment(response: { data?: NatureOfEmployment } | NatureOfEmployment): NatureOfEmployment {
  return 'data' in response && response.data ? response.data : (response as NatureOfEmployment);
}

export const natureOfEmploymentService = api.injectEndpoints({
  endpoints: (builder) => ({
    getNatureOfEmployments: builder.query<NatureOfEmploymentListResponse, { page?: number; per_page?: number } | void>({
      query: (params) => ({ url: 'nature-of-employments', params: params || undefined }),
      providesTags: ['natureOfEmployments'],
    }),
    getSingleNatureOfEmployment: builder.query<NatureOfEmployment, number>({
      query: (id) => `nature-of-employments/${id}`,
      transformResponse: unwrapNatureOfEmployment,
      providesTags: (_result, _error, id) => [{ type: 'natureOfEmployments', id }],
    }),
    createNatureOfEmployment: builder.mutation<NatureOfEmployment, NatureOfEmploymentRequest>({
      query: (body) => ({ url: 'nature-of-employments', method: 'POST', body }),
      transformResponse: unwrapNatureOfEmployment,
      invalidatesTags: ['natureOfEmployments'],
    }),
    updateNatureOfEmployment: builder.mutation<NatureOfEmployment, { id: number; data: NatureOfEmploymentRequest }>({
      query: ({ id, data }) => ({ url: `nature-of-employments/${id}`, method: 'PUT', body: data }),
      transformResponse: unwrapNatureOfEmployment,
      invalidatesTags: (_result, _error, { id }) => ['natureOfEmployments', { type: 'natureOfEmployments', id }],
    }),
    deleteNatureOfEmployment: builder.mutation<void, number>({
      query: (id) => ({ url: `nature-of-employments/${id}`, method: 'DELETE' }),
      invalidatesTags: (_result, _error, id) => ['natureOfEmployments', { type: 'natureOfEmployments', id }],
    }),
  }),
});

export const {
  useGetNatureOfEmploymentsQuery,
  useGetSingleNatureOfEmploymentQuery,
  useCreateNatureOfEmploymentMutation,
  useUpdateNatureOfEmploymentMutation,
  useDeleteNatureOfEmploymentMutation,
} = natureOfEmploymentService;
