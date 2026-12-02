import { useState } from 'react';
import { Alert, Box, Button, Card, Chip, MenuItem, Table, TableBody, TableCell, TableHead, TablePagination, TableRow, TextField, Typography } from '@mui/material';
import { DashboardContent } from 'src/layouts/dashboard';
import { getCurrentCompanyId, isSuperAdmin } from 'src/utils/auth';
import { useRouter } from 'src/routes/hooks';
import { useGetCompanyQuery } from '../../../../redux/service/companySlice';
import { useGetPendingApprovalsQuery } from '../../../../redux/service/approvalService';

export default function PendingApprovalsView() {
  const router = useRouter();
  const superAdmin = isSuperAdmin();
  const currentCompanyId = getCurrentCompanyId();
  const [selectedCompanyId, setSelectedCompanyId] = useState('');
  const companyId = superAdmin ? Number(selectedCompanyId) || undefined : currentCompanyId || undefined;
  const [page, setPage] = useState(1);
  const { data: companies, isLoading: loadingCompanies } = useGetCompanyQuery({ page: 1, limit: 100 }, { skip: !superAdmin });
  const { data, isLoading, isError } = useGetPendingApprovalsQuery(
    { company_id: companyId, page },
    { skip: !companyId, refetchOnMountOrArgChange: true }
  );
  const requests = data?.data ?? [];
  const openRequest = (id: number) => router.push(`/approvals/${id}${companyId ? `?company_id=${companyId}` : ''}`);

  return <DashboardContent>
    <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
      <Typography variant="h4" sx={{ flexGrow: 1 }}>Pending approvals</Typography>
      {superAdmin && <TextField select size="small" label="Company" value={selectedCompanyId} onChange={(event) => { setSelectedCompanyId(event.target.value); setPage(1); }} disabled={loadingCompanies} sx={{ minWidth: 220 }}>
        <MenuItem value="">Select a company</MenuItem>
        {(companies?.data ?? []).map((company: any) => <MenuItem key={company.id} value={String(company.id)}>{company.company_name}</MenuItem>)}
      </TextField>}
    </Box>
    {!companyId && <Alert sx={{ mb: 2 }} severity="info">{superAdmin ? 'Select a company to view its pending approvals.' : 'Your account has no company assigned.'}</Alert>}
    <Card>
      {isLoading ? <Typography sx={{ p: 3 }}>Loading pending approvals…</Typography> : isError ? <Alert severity="error" sx={{ m: 2 }}>Could not load pending approvals.</Alert> : <>
        <Box sx={{ overflowX: 'auto' }}><Table sx={{ minWidth: 760 }}>
          <TableHead><TableRow><TableCell>Document</TableCell><TableCell>Requester</TableCell><TableCell>Submitted</TableCell><TableCell>Current step</TableCell><TableCell>Status</TableCell><TableCell align="right">Action</TableCell></TableRow></TableHead>
          <TableBody>
            {requests.map((request) => {
              const currentStep = request.steps?.find((step) => step.step_order === request.current_step);
              const documentLabel = request.document?.plan_date
                ? `Tour plan · ${request.document.plan_date}`
                : `${request.module.replaceAll('_', ' ')} #${request.document_id}`;
              return <TableRow key={request.id} hover>
                <TableCell><Typography fontWeight={600}>{documentLabel}</Typography><Typography variant="body2" color="text.secondary">Request #{request.id}</Typography></TableCell>
                <TableCell>{request.requester?.name ?? `User #${request.requested_by}`}</TableCell>
                <TableCell>{request.submitted_at ? new Date(request.submitted_at).toLocaleString() : '—'}</TableCell>
                <TableCell>{currentStep ? `${currentStep.step_order}. ${currentStep.name}` : `Step ${request.current_step}`}</TableCell>
                <TableCell><Chip size="small" color="warning" label={request.status} /></TableCell>
                <TableCell align="right"><Button size="small" onClick={() => openRequest(request.id)}>Review</Button></TableCell>
              </TableRow>;
            })}
            {!requests.length && <TableRow><TableCell colSpan={6} align="center">No pending approvals assigned to you.</TableCell></TableRow>}
          </TableBody>
        </Table></Box>
        <TablePagination component="div" page={(data?.current_page ?? page) - 1} count={data?.total ?? requests.length} rowsPerPage={data?.per_page ?? 15} onPageChange={(_, nextPage) => setPage(nextPage + 1)} onRowsPerPageChange={() => {}} rowsPerPageOptions={[15]} />
      </>}
    </Card>
  </DashboardContent>;
}
