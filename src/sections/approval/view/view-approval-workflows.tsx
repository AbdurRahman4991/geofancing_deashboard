import { useState } from 'react';
import { Alert, Box, Button, Card, IconButton, MenuItem, Stack, Switch, Table, TableBody, TableCell, TableHead, TableRow, TablePagination, TextField, Typography } from '@mui/material';
import { DashboardContent } from 'src/layouts/dashboard';
import { Iconify } from 'src/components/iconify';
import { getCurrentCompanyId } from 'src/utils/auth';
import { useRouter } from 'src/routes/hooks';
import { useGetCompanyQuery } from '../../../../redux/service/companySlice';
import { useDeleteApprovalWorkflowMutation, useGetApprovalWorkflowsQuery } from '../../../../redux/service/approvalWorkflowService';

export function ViewApprovalWorkflow() {
  const currentCompanyId = getCurrentCompanyId();
  const [companySelection, setCompanySelection] = useState('');
  const companyId = currentCompanyId || Number(companySelection);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [search, setSearch] = useState('');
  const router = useRouter();
  const { data: companies, isLoading: loadingCompanies } = useGetCompanyQuery({ page: 1, limit: 100 }, { skip: Boolean(currentCompanyId) });
  const { data, isLoading, isError } = useGetApprovalWorkflowsQuery({ company_id: companyId || undefined, page, per_page: perPage, search: search.trim() || undefined }, { skip: !currentCompanyId && !companyId });
  const [deleteWorkflow] = useDeleteApprovalWorkflowMutation();
  const workflows = data?.data ?? [];
  const pagination = data;

  const removeWorkflow = async (id: number, name: string) => {
    if (!window.confirm(`Delete the approval workflow “${name}”?`)) return;
    try { await deleteWorkflow({ id, company_id: companyId || undefined }).unwrap(); }
    catch (error: any) { window.alert(error?.data?.message || 'Could not delete approval workflow.'); }
  };

  return <DashboardContent>
    <Box sx={{ mb: 4, display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
      <Typography variant="h4" sx={{ flexGrow: 1 }}>Approval workflows</Typography>
      {!currentCompanyId && <TextField select size="small" label="Company" value={companySelection} onChange={(event) => { setCompanySelection(event.target.value); setPage(1); }} disabled={loadingCompanies} sx={{ minWidth: 210 }}>
        <MenuItem value="">Select a company</MenuItem>{(companies?.data ?? []).map((company: any) => <MenuItem key={company.id} value={String(company.id)}>{company.company_name}</MenuItem>)}
      </TextField>}
      <Button variant="contained" color="inherit" startIcon={<Iconify icon="mingcute:add-line" />} disabled={!companyId} onClick={() => router.push('/create/approval-workflows')}>New workflow</Button>
    </Box>
    {!companyId && <Alert sx={{ mb: 2 }} severity="info">Select a company to manage its approval workflows.</Alert>}
    <Card>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ p: 2 }}>
        <TextField size="small" fullWidth label="Search workflows" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} />
      </Stack>
      {isLoading ? <Typography sx={{ p: 3 }}>Loading approval workflows…</Typography> : isError ? <Alert severity="error" sx={{ m: 2 }}>Could not load approval workflows.</Alert> : <>
        <Box sx={{ overflowX: 'auto' }}><Table sx={{ minWidth: 760 }}>
          <TableHead><TableRow><TableCell>Name</TableCell><TableCell>Module</TableCell><TableCell>Steps</TableCell><TableCell>Status</TableCell><TableCell align="right">Actions</TableCell></TableRow></TableHead>
          <TableBody>{workflows.map((workflow) => <TableRow key={workflow.id} hover>
            <TableCell><Typography fontWeight={600}>{workflow.name}</Typography></TableCell><TableCell>{workflow.module.replaceAll('_', ' ')}</TableCell>
            <TableCell>{(workflow.steps ?? []).map((step) => `${step.step_order}. ${step.name}`).join(' → ') || '—'}</TableCell>
            <TableCell><Switch checked={Boolean(workflow.is_active)} disabled inputProps={{ 'aria-label': `${workflow.name} active status` }} />{workflow.is_active ? 'Active' : 'Inactive'}</TableCell>
            <TableCell align="right"><IconButton aria-label={`Edit ${workflow.name}`} onClick={() => router.push(`/edit/approval-workflows/${workflow.id}`)}><Iconify icon="solar:pen-bold" /></IconButton><IconButton aria-label={`Delete ${workflow.name}`} color="error" onClick={() => void removeWorkflow(workflow.id, workflow.name)}><Iconify icon="solar:trash-bin-trash-bold" /></IconButton></TableCell>
          </TableRow>)}
          {!workflows.length && <TableRow><TableCell colSpan={5} align="center">{search ? 'No matching workflows found.' : 'No approval workflows yet.'}</TableCell></TableRow>}</TableBody>
        </Table></Box>
        <TablePagination component="div" page={(pagination?.current_page ?? page) - 1} count={pagination?.total ?? workflows.length} rowsPerPage={pagination?.per_page ?? perPage} onPageChange={(_, newPage) => setPage(newPage + 1)} onRowsPerPageChange={(event) => { setPerPage(Number(event.target.value)); setPage(1); }} rowsPerPageOptions={[5, 10, 25, 50]} />
      </>}
    </Card>
  </DashboardContent>;
}

export default ViewApprovalWorkflow;
