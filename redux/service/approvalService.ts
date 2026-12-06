import { api } from '../api/baseApi';

export interface ApprovalRequestStep {
  id: number;
  step_order: number;
  name: string;
  approver_type: string;
  status: 'waiting' | 'pending' | 'approved' | 'rejected' | 'cancelled' | string;
  assigned_approver_ids?: number[];
  action_at?: string | null;
  remarks?: string | null;
  actor?: { id: number; name: string } | null;
}

export interface ApprovalDocument {
  id: number;
  plan_date?: string;
  notes?: string | null;
  status?: string;
  employee?: { id: number; name: string; email?: string } | null;
  creator?: { id: number; name: string } | null;
  stops?: Array<{
    id?: number;
    geofence_id: number;
    planned_arrival_time?: string | null;
    notes?: string | null;
    geofence?: { id: number; firm_name: string; address?: string | null } | null;
  }>;
}

export interface ApprovalRequest {
  id: number;
  company_id: number;
  workflow_id: number;
  module: string;
  document_id: number;
  requested_by: number;
  current_step: number;
  status: string;
  submitted_at?: string;
  completed_at?: string | null;
  requester?: { id: number; name: string; email?: string };
  document?: ApprovalDocument | null;
  steps: ApprovalRequestStep[];
}

export interface ApprovalRequestPage {
  data: ApprovalRequest[];
  current_page?: number;
  per_page?: number;
  total?: number;
  last_page?: number;
}

type ApprovalParams = { company_id?: number; page?: number };
type ApprovalResponse<T> = T | { data: T; message?: string };

const unwrapApproval = (response: ApprovalResponse<ApprovalRequest>): ApprovalRequest =>
  'data' in response ? response.data : response;

const unwrapApprovalPage = (response: ApprovalResponse<ApprovalRequestPage>): ApprovalRequestPage =>
  'data' in response && !Array.isArray(response.data) ? response.data : response as ApprovalRequestPage;

export const approvalService = api.injectEndpoints({
  endpoints: (builder) => ({
    getPendingApprovals: builder.query<ApprovalRequestPage, ApprovalParams>({
      query: (params) => ({ url: 'approvals/pending', params }),
      transformResponse: unwrapApprovalPage,
      providesTags: ['approvals'],
    }),
    getApproval: builder.query<ApprovalRequest, { id: number; company_id?: number }>({
      query: ({ id, company_id }) => ({ url: `approvals/${id}`, params: company_id ? { company_id } : undefined }),
      transformResponse: unwrapApproval,
      providesTags: ['approvals'],
    }),
    getApprovalHistory: builder.query<ApprovalRequestStep[], { id: number; company_id?: number }>({
      query: ({ id, company_id }) => ({ url: `approvals/${id}/history`, params: company_id ? { company_id } : undefined }),
      transformResponse: (response: ApprovalResponse<ApprovalRequestStep[]>) =>
        Array.isArray(response) ? response : response.data,
      providesTags: ['approvals'],
    }),
    approveRequest: builder.mutation<ApprovalRequest, { id: number; company_id?: number; remarks?: string }>({
      query: ({ id, company_id, remarks }) => ({
        url: `approvals/${id}/approve`, method: 'POST',
        params: company_id ? { company_id } : undefined,
        body: remarks ? { remarks } : {},
      }),
      transformResponse: unwrapApproval,
      invalidatesTags: ['approvals', 'tourPlans'],
    }),
    rejectRequest: builder.mutation<ApprovalRequest, { id: number; company_id?: number; remarks: string }>({
      query: ({ id, company_id, remarks }) => ({
        url: `approvals/${id}/reject`, method: 'POST',
        params: company_id ? { company_id } : undefined,
        body: { remarks },
      }),
      transformResponse: unwrapApproval,
      invalidatesTags: ['approvals', 'tourPlans'],
    }),
  }),
});

export const {
  useGetPendingApprovalsQuery,
  useGetApprovalQuery,
  useGetApprovalHistoryQuery,
  useApproveRequestMutation,
  useRejectRequestMutation,
} = approvalService;
