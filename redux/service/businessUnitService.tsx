import { api } from '../api/baseApi';

export interface BusinessUnitCompany {
  id: number;
  company_name: string;
  avatar_url: string;
  media: unknown[];
}

export interface BusinessUnit {
  id: number;
  company_id: number;
  name: string;
  description: string | null;
  status: string;
  created_at: string;
  updated_at: string;
  company: BusinessUnitCompany | null;
}

export interface BusinessUnitListResponse {
  message: string;
  data: {
    current_page: number;
    data: BusinessUnit[];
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

export interface BusinessUnitRequest {
  company_id: number;
  name: string;
  description: string | null;
  status: string;
}

function unwrapBusinessUnit(response: { data?: BusinessUnit } | BusinessUnit): BusinessUnit {
  return 'data' in response && response.data ? response.data : (response as BusinessUnit);
}

export const businessUnitService = api.injectEndpoints({
  endpoints: (builder) => ({
    getBusinessUnits: builder.query<BusinessUnitListResponse, { page?: number; per_page?: number } | void>({
      query: (params) => ({ url: 'business-units', params: params || undefined }),
      providesTags: ['businessUnits'],
    }),
    getSingleBusinessUnit: builder.query<BusinessUnit, number>({
      query: (id) => `business-units/${id}`,
      transformResponse: unwrapBusinessUnit,
      providesTags: (_result, _error, id) => [{ type: 'businessUnits', id }],
    }),
    createBusinessUnit: builder.mutation<BusinessUnit, BusinessUnitRequest>({
      query: (body) => ({ url: 'business-units', method: 'POST', body }),
      transformResponse: unwrapBusinessUnit,
      invalidatesTags: ['businessUnits'],
    }),
    updateBusinessUnit: builder.mutation<BusinessUnit, { id: number; data: BusinessUnitRequest }>({
      query: ({ id, data }) => ({ url: `business-units/${id}`, method: 'PUT', body: data }),
      transformResponse: unwrapBusinessUnit,
      invalidatesTags: (_result, _error, { id }) => ['businessUnits', { type: 'businessUnits', id }],
    }),
    deleteBusinessUnit: builder.mutation<void, number>({
      query: (id) => ({ url: `business-units/${id}`, method: 'DELETE' }),
      invalidatesTags: (_result, _error, id) => ['businessUnits', { type: 'businessUnits', id }],
    }),
  }),
});

export const {
  useGetBusinessUnitsQuery,
  useGetSingleBusinessUnitQuery,
  useCreateBusinessUnitMutation,
  useUpdateBusinessUnitMutation,
  useDeleteBusinessUnitMutation,
} = businessUnitService;
