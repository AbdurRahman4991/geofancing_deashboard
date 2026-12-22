import { useState } from 'react';

import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import FormControl from '@mui/material/FormControl';
import Grid from '@mui/material/Grid';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { DashboardContent } from 'src/layouts/dashboard';
import { getCurrentCompanyId, isSuperAdmin } from 'src/utils/auth';
import {
  useExportCustomerLedgerReportMutation,
  useGetCustomerLedgerReportQuery,
} from '../../../redux/service/customerLedgerReportService';

const today = new Date();
const dateString = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const amount = (value: number | string) =>
  Number(value || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function SummaryCard({ title, value, monetary = false }: { title: string; value: string | number; monetary?: boolean }) {
  return (
    <Card sx={{ p: 2.5, height: '100%' }}>
      <Typography variant="body2" color="text.secondary">{title}</Typography>
      <Typography variant="h5" sx={{ mt: 1 }}>{monetary ? amount(value) : value}</Typography>
    </Card>
  );
}

export default function CustomerLedgerReport() {
  const companyId = getCurrentCompanyId();
  const superAdmin = isSuperAdmin();
  const [fromDate, setFromDate] = useState(dateString(new Date(today.getFullYear(), today.getMonth(), 1)));
  const [toDate, setToDate] = useState(dateString(new Date(today.getFullYear(), today.getMonth() + 1, 0)));
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(0);
  const perPage = 20;
  const reportParams = {
    ...(superAdmin && companyId ? { company_id: companyId } : {}),
    from_date: fromDate,
    to_date: toDate,
    ...(status ? { status: status as 'paid' | 'unpaid' | 'due' } : {}),
    ...(search ? { search } : {}),
  };
  const { data, isLoading, isFetching, isError } = useGetCustomerLedgerReportQuery(
    { ...reportParams, page: page + 1, per_page: perPage },
    { skip: superAdmin && !companyId }
  );
  const [exportReport, { isLoading: isExporting, isError: isExportError }] = useExportCustomerLedgerReportMutation();
  const summary = data?.summary;

  const handleExportPdf = async () => {
    try {
      const file = await exportReport({ ...reportParams, export: 'pdf' }).unwrap();
      const url = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.href = url;
      link.download = `customer-ledger-report-${fromDate}-to-${toDate}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Could not export the customer ledger report.', error);
    }
  };

  return (
    <DashboardContent>
      <Stack spacing={2} sx={{ mb: 3 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} justifyContent="space-between" spacing={2}>
          <Typography variant="h4">Customer Ledger Report</Typography>
          <Button variant="outlined" onClick={handleExportPdf} disabled={isExporting || (superAdmin && !companyId)}>{isExporting ? 'Preparing PDF...' : 'Download PDF'}</Button>
        </Stack>
        {isExportError && <Alert severity="error">Could not download the customer ledger report PDF. Please try again.</Alert>}
        {superAdmin && !companyId && <Alert severity="warning">Select a company to view this report.</Alert>}
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} useFlexGap flexWrap="wrap">
          <TextField label="From date" type="date" size="small" value={fromDate} onChange={(event) => { setFromDate(event.target.value); setPage(0); }} InputLabelProps={{ shrink: true }} />
          <TextField label="To date" type="date" size="small" value={toDate} onChange={(event) => { setToDate(event.target.value); setPage(0); }} InputLabelProps={{ shrink: true }} inputProps={{ min: fromDate }} />
          <TextField label="Search customer" size="small" value={searchInput} onChange={(event) => setSearchInput(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') { setSearch(searchInput.trim()); setPage(0); } }} />
          <Button variant="outlined" onClick={() => { setSearch(searchInput.trim()); setPage(0); }}>Search</Button>
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel id="customer-ledger-status-label">Payment status</InputLabel>
            <Select labelId="customer-ledger-status-label" value={status} label="Payment status" onChange={(event) => { setStatus(event.target.value); setPage(0); }}>
              <MenuItem value="">All statuses</MenuItem>
              <MenuItem value="paid">Paid</MenuItem>
              <MenuItem value="unpaid">Unpaid</MenuItem>
              <MenuItem value="due">Partially paid / due</MenuItem>
            </Select>
          </FormControl>
        </Stack>
      </Stack>

      {isError ? <Alert severity="error" sx={{ mb: 2 }}>Could not load the customer ledger report.</Alert> : <>
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}><SummaryCard title="Customers" value={isLoading ? '—' : summary?.total_customers ?? 0} /></Grid>
          <Grid item xs={12} sm={6} md={3}><SummaryCard title="Total sales" value={isLoading ? '—' : summary?.total_sales ?? 0} monetary /></Grid>
          <Grid item xs={12} sm={6} md={3}><SummaryCard title="Total paid" value={isLoading ? '—' : summary?.total_paid ?? 0} monetary /></Grid>
          <Grid item xs={12} sm={6} md={3}><SummaryCard title="Total due" value={isLoading ? '—' : summary?.total_due ?? 0} monetary /></Grid>
        </Grid>
        <Card>
          <TableContainer>
            <Table sx={{ minWidth: 1050 }}>
              <TableHead><TableRow>
                {['Customer', 'Code', 'Opening balance', 'Sales', 'Paid', 'Returns', 'Due', 'Status'].map((label) => <TableCell key={label}>{label}</TableCell>)}
              </TableRow></TableHead>
              <TableBody>
                {(data?.data ?? []).map((customer) => <TableRow key={customer.id} hover>
                  <TableCell><Typography variant="body2">{customer.firm_name}</Typography>{customer.address && <Typography variant="caption" color="text.secondary">{customer.address}</Typography>}</TableCell>
                  <TableCell>{customer.customer_code || '—'}</TableCell>
                  <TableCell align="right">{amount(customer.opening_balance)}</TableCell>
                  <TableCell align="right">{amount(customer.sales)}</TableCell>
                  <TableCell align="right">{amount(customer.paid)}</TableCell>
                  <TableCell align="right">{amount(customer.returned)}</TableCell>
                  <TableCell align="right">{amount(customer.due)}</TableCell>
                  <TableCell><Chip size="small" label={customer.status} color={customer.status === 'paid' ? 'success' : customer.status === 'due' ? 'warning' : 'default'} /></TableCell>
                </TableRow>)}
                {!isLoading && (data?.data.length ?? 0) === 0 && <TableRow><TableCell colSpan={8} align="center">No customers match these filters.</TableCell></TableRow>}
                {isLoading && <TableRow><TableCell colSpan={8} align="center">Loading customer ledger report...</TableCell></TableRow>}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination component="div" count={data?.pagination.total ?? 0} page={page} onPageChange={(_event, nextPage) => setPage(nextPage)} rowsPerPage={perPage} rowsPerPageOptions={[perPage]} />
          {isFetching && !isLoading && <Typography sx={{ px: 2, pb: 1 }} variant="caption" color="text.secondary">Updating report...</Typography>}
        </Card>
      </>}
    </DashboardContent>
  );
}
