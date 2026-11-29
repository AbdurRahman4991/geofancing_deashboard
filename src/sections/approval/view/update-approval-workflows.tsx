import { useParams } from 'react-router-dom';
import { Alert, Typography } from '@mui/material';
import { DashboardContent } from 'src/layouts/dashboard';
import { getCurrentCompanyId } from 'src/utils/auth';
import { useGetApprovalWorkflowQuery } from '../../../../redux/service/approvalWorkflowService';
import { WorkflowForm } from './workflow-form';

export default function UpdateApprovalWorkflow() {
  const { id } = useParams();
  const companyId = getCurrentCompanyId();
  const workflowId = Number(id);
  const { data, isLoading, isError } = useGetApprovalWorkflowQuery({ id: workflowId, company_id: companyId || undefined }, { skip: !Number.isInteger(workflowId) || workflowId < 1 });
  if (isLoading) return <DashboardContent><Typography sx={{ p: 3 }}>Loading approval workflow…</Typography></DashboardContent>;
  if (isError || !data) return <DashboardContent><Alert severity="error">Could not load this approval workflow. Return to the workflow list and try again.</Alert></DashboardContent>;
  return <WorkflowForm workflow={data} />;
}
