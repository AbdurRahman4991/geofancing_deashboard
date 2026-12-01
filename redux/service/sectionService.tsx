import { api } from '../api/baseApi';

export interface SectionCompany {
  id: number;
  company_name: string;
  avatar_url: string;
  media: unknown[];
}

export interface Section {
  id: number;
  company_id: number;
  name: string;
  description: string | null;
  status: string;
  created_at: string;
  updated_at: string;
  company: SectionCompany | null;
}

export interface SectionListResponse {
  message: string;
  data: {
    current_page: number;
    data: Section[];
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

export interface SectionRequest {
  company_id: number;
  name: string;
  description: string | null;
  status: string;
}

function unwrapSection(response: { data?: Section } | Section): Section {
  return 'data' in response && response.data ? response.data : (response as Section);
}

export const sectionService = api.injectEndpoints({
  endpoints: (builder) => ({
    getSections: builder.query<SectionListResponse, { page?: number; per_page?: number } | void>({
      query: (params) => ({ url: 'sections', params: params || undefined }),
      providesTags: ['sections'],
    }),
    getSingleSection: builder.query<Section, number>({
      query: (id) => `sections/${id}`,
      transformResponse: unwrapSection,
      providesTags: (_result, _error, id) => [{ type: 'sections', id }],
    }),
    createSection: builder.mutation<Section, SectionRequest>({
      query: (body) => ({ url: 'sections', method: 'POST', body }),
      transformResponse: unwrapSection,
      invalidatesTags: ['sections'],
    }),
    updateSection: builder.mutation<Section, { id: number; data: SectionRequest }>({
      query: ({ id, data }) => ({ url: `sections/${id}`, method: 'PUT', body: data }),
      transformResponse: unwrapSection,
      invalidatesTags: (_result, _error, { id }) => ['sections', { type: 'sections', id }],
    }),
    deleteSection: builder.mutation<void, number>({
      query: (id) => ({ url: `sections/${id}`, method: 'DELETE' }),
      invalidatesTags: (_result, _error, id) => ['sections', { type: 'sections', id }],
    }),
  }),
});

export const {
  useGetSectionsQuery,
  useGetSingleSectionQuery,
  useCreateSectionMutation,
  useUpdateSectionMutation,
  useDeleteSectionMutation,
} = sectionService;
