import { api } from '../api/baseApi';

export type WorkflowApproverType = 'role' | 'employee';
export interface ApprovalWorkflowStep {
  id?: number;
  workflow_id?: number;
  step_order: number;
  name: string;
  approver_type: WorkflowApproverType;
  department_id: number | null;
  approver_employee_id: number | null;
  approver_role: string | null;
}
export interface ApprovalWorkflow {
  id: number;
  company_id: number;
  name: string;
  module: string;
  is_active: boolean;
  steps: ApprovalWorkflowStep[];
  created_at?: string;
  updated_at?: string;
}
export interface ApprovalWorkflowInput {
  name: string;
  module: string;
  is_active: boolean;
  steps: ApprovalWorkflowStep[];
}
interface WorkflowPage { data: ApprovalWorkflow[]; current_page?: number; per_page?: number; total?: number; last_page?: number }
type ListResponse = WorkflowPage | { data: WorkflowPage | ApprovalWorkflow[] };
type ItemResponse = ApprovalWorkflow | { data: ApprovalWorkflow };
const unwrapItem = (response: ItemResponse): ApprovalWorkflow => 'id' in response ? response : response.data;
const unwrapList = (response: ListResponse): WorkflowPage => {
  if (Array.isArray(response.data)) return response as WorkflowPage;
  return response.data;
};

export const approvalWorkflowService = api.injectEndpoints({
  endpoints: (builder) => ({
    getApprovalWorkflows: builder.query<WorkflowPage, { company_id?: number; page?: number; per_page?: number; search?: string }>({
      query: (params) => ({ url: 'approval-workflows', params }),
      transformResponse: unwrapList,
      providesTags: ['approvalWorkflows'],
    }),
    getApprovalWorkflow: builder.query<ApprovalWorkflow, { id: number; company_id?: number }>({
      query: ({ id, company_id }) => ({ url: `approval-workflows/${id}`, params: company_id ? { company_id } : undefined }),
      transformResponse: unwrapItem,
      providesTags: ['approvalWorkflows'],
    }),
    createApprovalWorkflow: builder.mutation<ApprovalWorkflow, { company_id?: number; data: ApprovalWorkflowInput }>({
      query: ({ company_id, data }) => ({
        url: 'approval-workflows',
        method: 'POST',
        params: company_id ? { company_id } : undefined,
        body: data,
      }),
      transformResponse: unwrapItem,
      invalidatesTags: ['approvalWorkflows'],
    }),
    updateApprovalWorkflow: builder.mutation<ApprovalWorkflow, { id: number; company_id?: number; data: ApprovalWorkflowInput }>({
      query: ({ id, company_id, data }) => ({
        url: `approval-workflows/${id}`,
        method: 'PUT',
        params: company_id ? { company_id } : undefined,
        body: data,
      }),
      transformResponse: unwrapItem,
      invalidatesTags: ['approvalWorkflows'],
    }),
    deleteApprovalWorkflow: builder.mutation<void, { id: number; company_id?: number }>({
      query: ({ id, company_id }) => ({ url: `approval-workflows/${id}`, method: 'DELETE', params: company_id ? { company_id } : undefined }),
      invalidatesTags: ['approvalWorkflows'],
    }),
  }),
});
export const { useGetApprovalWorkflowsQuery, useGetApprovalWorkflowQuery, useCreateApprovalWorkflowMutation, useUpdateApprovalWorkflowMutation, useDeleteApprovalWorkflowMutation } = approvalWorkflowService;
