import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { DashboardContent } from 'src/layouts/dashboard';
import { getCurrentCompanyId } from 'src/utils/auth';
import { useGetCustomerLedgerQuery } from '../../../../redux/service/customerLedgerService';

const money = (value: number | string) => Number(value || 0).toFixed(2);

export default function CustomerLedgerView() {
  const companyId = getCurrentCompanyId();
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const { data, isLoading, isError, refetch } = useGetCustomerLedgerQuery({ company_id: companyId, page: page + 1, per_page: 20, search }, { skip: !companyId });
  const rows = data?.data.data ?? [];

  return <DashboardContent>
    <Box sx={{ mb: 3 }}><Typography variant="h4">Customer Ledger</Typography></Box>
    {!companyId && <Alert severity="warning" sx={{ mb: 2 }}>Select a company to view customer ledgers.</Alert>}
    {isError && <Alert severity="error" sx={{ mb: 2 }} action={<Button color="inherit" onClick={() => refetch()}>Retry</Button>}>Could not load customer ledger.</Alert>}
    <Card>
      <Box sx={{ p: 2 }}><TextField label="Search customer or code" value={search} onChange={(event) => { setSearch(event.target.value); setPage(0); }} fullWidth /></Box>
      <Box sx={{ overflowX: 'auto' }}><Table sx={{ minWidth: 850 }}><TableHead><TableRow>{['Customer code', 'Customer', 'Address', 'Sales', 'Paid', 'Returned', 'Due', 'Ledger'].map((label) => <TableCell key={label}>{label}</TableCell>)}</TableRow></TableHead><TableBody>
        {rows.map((row) => <TableRow key={row.id} hover><TableCell>{row.customer_code || '—'}</TableCell><TableCell>{row.firm_name}</TableCell><TableCell>{row.address || '—'}</TableCell><TableCell>{money(row.sales)}</TableCell><TableCell>{money(row.paid)}</TableCell><TableCell>{money(row.returned)}</TableCell><TableCell>{money(row.due)}</TableCell><TableCell><Button component={RouterLink} to={`/single-customers-ledger/${row.id}`} size="small">View ledger</Button></TableCell></TableRow>)}
        {!rows.length && !isLoading && <TableRow><TableCell colSpan={8} align="center">No customers found.</TableCell></TableRow>}
      </TableBody></Table></Box>
      <TablePagination component="div" page={page} count={data?.data.total ?? 0} rowsPerPage={20} rowsPerPageOptions={[20]} onPageChange={(_, next) => setPage(next)} />
    </Card>
  </DashboardContent>;
}
