import { useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Alert, Box, Button, Card, Chip, Divider, Stack, TextField, Typography } from '@mui/material';
import { toast } from 'react-toastify';
import { DashboardContent } from 'src/layouts/dashboard';
import { getCurrentCompanyId, getCurrentUser, isSuperAdmin } from 'src/utils/auth';
import { useRouter } from 'src/routes/hooks';
import { useApproveRequestMutation, useGetApprovalHistoryQuery, useGetApprovalQuery, useRejectRequestMutation } from '../../../../redux/service/approvalService';

export default function ApprovalDetailView() {
  const { id = '' } = useParams();
  const [searchParams] = useSearchParams();
  const router = useRouter();
  const approvalId = Number(id);
  const currentUser = getCurrentUser();
  const currentUserId = Number(currentUser.id);
  const superAdmin = isSuperAdmin();
  const companyId = getCurrentCompanyId() || Number(searchParams.get('company_id')) || undefined;
  const queryArgs = { id: approvalId, company_id: companyId };
  const validId = Number.isInteger(approvalId) && approvalId > 0;
  const { data: approval, isLoading, isError } = useGetApprovalQuery(queryArgs, { skip: !validId || (superAdmin && !companyId) });
  const { data: history } = useGetApprovalHistoryQuery(queryArgs, { skip: !validId || (superAdmin && !companyId) });
  const [approveRequest, { isLoading: approving }] = useApproveRequestMutation();
  const [rejectRequest, { isLoading: rejecting }] = useRejectRequestMutation();
  const [remarks, setRemarks] = useState('');
  const [rejectMode, setRejectMode] = useState(false);
  const acting = approving || rejecting;
  const activeStep = approval?.steps?.find((step) => step.step_order === approval.current_step);
  const isAssignedApprover = Number.isInteger(currentUserId) && Boolean(activeStep?.assigned_approver_ids?.some((userId) => Number(userId) === currentUserId));
  const canAct = approval?.status === 'pending' && isAssignedApprover && approval.requested_by !== currentUserId;

  const approve = async () => {
    try {
      const result = await approveRequest({ id: approvalId, company_id: companyId, remarks: remarks.trim() || undefined }).unwrap();
      toast.success(result.status === 'approved' ? 'Approval completed.' : 'Approved. The request moved to the next step.');
      router.push('/approvals/pending');
    } catch (error: any) {
      toast.error(error?.data?.message || 'Could not approve this request.');
    }
  };

  const reject = async () => {
    if (!remarks.trim()) return;
    try {
      await rejectRequest({ id: approvalId, company_id: companyId, remarks: remarks.trim() }).unwrap();
      toast.success('Approval request rejected.');
      router.push('/approvals/pending');
    } catch (error: any) {
      toast.error(error?.data?.message || 'Could not reject this request.');
    }
  };

  if (isLoading) return <DashboardContent><Typography sx={{ p: 3 }}>Loading approval request…</Typography></DashboardContent>;
  if (superAdmin && !companyId) return <DashboardContent><Stack spacing={2}><Alert severity="info">Select the company from Pending approvals to open this request.</Alert><Button onClick={() => router.push('/approvals/pending')}>Back to pending approvals</Button></Stack></DashboardContent>;
  if (isError || !approval) return <DashboardContent><Stack spacing={2}><Alert severity="error">Could not load this approval request. It may not be assigned to your account.</Alert><Button onClick={() => router.push('/approvals/pending')}>Back to pending approvals</Button></Stack></DashboardContent>;

  const document = approval.document;
  return <DashboardContent>
    <Stack spacing={2.5}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
        <Typography variant="h4" sx={{ flexGrow: 1 }}>Approval request #{approval.id}</Typography>
        <Chip label={approval.status} color={approval.status === 'pending' ? 'warning' : approval.status === 'approved' ? 'success' : approval.status === 'rejected' ? 'error' : 'default'} />
        <Button onClick={() => router.push('/approvals/pending')}>Back to pending</Button>
      </Box>
      <Card sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>Request details</Typography>
        <Stack spacing={1}>
          <Typography><b>Module:</b> {approval.module.replaceAll('_', ' ')}</Typography>
          <Typography><b>Document ID:</b> {approval.document_id}</Typography>
          <Typography><b>Requested by:</b> {approval.requester?.name ?? `User #${approval.requested_by}`}</Typography>
          <Typography><b>Submitted:</b> {approval.submitted_at ? new Date(approval.submitted_at).toLocaleString() : '—'}</Typography>
          <Typography><b>Current step:</b> {activeStep ? `${activeStep.step_order}. ${activeStep.name}` : approval.current_step}</Typography>
        </Stack>
      </Card>

      {document && <Card sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>Tour plan</Typography>
        <Stack spacing={1}>
          <Typography><b>Date:</b> {document.plan_date ?? '—'}</Typography>
          <Typography><b>Employee:</b> {document.employee?.name ?? document.creator?.name ?? '—'}</Typography>
          <Typography><b>Plan status:</b> {document.status ?? '—'}</Typography>
          <Typography><b>Notes:</b> {document.notes || '—'}</Typography>
          <Divider sx={{ my: 1 }} />
          <Typography fontWeight={600}>Stops</Typography>
          {document.stops?.length ? document.stops.map((stop, index) => <Typography key={stop.id ?? `${stop.geofence_id}-${index}`}>
            {index + 1}. {stop.geofence?.firm_name ?? `Geofence #${stop.geofence_id}`}{stop.geofence?.address ? ` — ${stop.geofence.address}` : ''}{stop.planned_arrival_time ? ` · ${stop.planned_arrival_time}` : ''}
          </Typography>) : <Typography color="text.secondary">No stops listed.</Typography>}
        </Stack>
      </Card>}

      <Card sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>Approval history</Typography>
        <Stack spacing={1.5}>
          {(history ?? approval.steps ?? []).map((step) => <Box key={step.id} sx={{ p: 1.5, border: 1, borderColor: 'divider', borderRadius: 1 }}>
            <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap">
              <Typography fontWeight={600}>{step.step_order}. {step.name}</Typography>
              <Chip size="small" label={step.status} color={step.status === 'approved' ? 'success' : step.status === 'rejected' ? 'error' : step.status === 'pending' ? 'warning' : 'default'} />
            </Stack>
            {step.actor?.name && <Typography variant="body2" color="text.secondary">Action by {step.actor.name}</Typography>}
            {step.action_at && <Typography variant="body2" color="text.secondary">{new Date(step.action_at).toLocaleString()}</Typography>}
            {step.remarks && <Typography variant="body2">Remarks: {step.remarks}</Typography>}
          </Box>)}
          {!history?.length && !approval.steps?.length && <Typography color="text.secondary">No approval steps found.</Typography>}
        </Stack>
      </Card>

      {canAct && <Card sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>Your decision</Typography>
        <Stack spacing={2}>
          <TextField label={rejectMode ? 'Rejection remarks' : 'Remarks (optional)'} value={remarks} onChange={(event) => setRemarks(event.target.value)} multiline minRows={3} required={rejectMode} />
          {!rejectMode ? <Stack direction="row" spacing={1} justifyContent="flex-end">
            <Button color="error" onClick={() => setRejectMode(true)}>Reject</Button>
            <Button variant="contained" color="success" onClick={() => void approve()} disabled={acting}>{approving ? 'Approving…' : 'Approve and continue'}</Button>
          </Stack> : <Stack direction="row" spacing={1} justifyContent="flex-end">
            <Button onClick={() => { setRejectMode(false); setRemarks(''); }}>Cancel</Button>
            <Button variant="contained" color="error" onClick={() => void reject()} disabled={acting || !remarks.trim()}>{rejecting ? 'Rejecting…' : 'Confirm rejection'}</Button>
          </Stack>}
        </Stack>
      </Card>}
      {approval.status === 'pending' && !canAct && <Alert severity="info">This request is pending, but your account is not assigned to its current step.</Alert>}
    </Stack>
  </DashboardContent>;
}
