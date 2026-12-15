import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import { DashboardContent } from 'src/layouts/dashboard';
import { getCurrentCompanyId } from 'src/utils/auth';
import { useGetInvoicesQuery } from '../../../../redux/service/deliveryDocumentService';

export default function InvoiceView() {
  const [page, setPage] = useState(0);
  const companyId = getCurrentCompanyId();
  const { data, isLoading, isError, refetch } = useGetInvoicesQuery({ company_id: companyId, page: page + 1, per_page: 10 }, { skip: !companyId });
  const rows = data?.data.data ?? [];
  return <DashboardContent>
    <Box sx={{ mb: 4, display: 'flex', alignItems: 'center' }}><Typography variant="h4" sx={{ flexGrow: 1 }}>Invoices</Typography><Button component={RouterLink} to="/create/invoice" variant="contained">Create Invoice</Button></Box>
    {!companyId && <Alert severity="warning" sx={{ mb: 2 }}>Select a company to view invoices.</Alert>}
    {isError && <Alert severity="error" sx={{ mb: 2 }} action={<Button color="inherit" onClick={() => refetch()}>Retry</Button>}>Could not load invoices. Check that the backend route is available.</Alert>}
    <Card><Box sx={{ overflowX: 'auto' }}><Table sx={{ minWidth: 800 }}><TableHead><TableRow>{['Invoice #', 'Date', 'Challan #', 'Order', 'Customer', 'Subtotal', 'Discount', 'Tax', 'Total', 'Paid', 'Status'].map((label) => <TableCell key={label}>{label}</TableCell>)}</TableRow></TableHead><TableBody>
      {rows.map((row) => <TableRow key={row.id} hover><TableCell>{row.invoice_number}</TableCell><TableCell>{row.invoice_date}</TableCell><TableCell>{row.challan?.challan_number ?? `#${row.delivery_challan_id}`}</TableCell><TableCell>{row.challan?.order?.order_number ?? '—'}</TableCell><TableCell>{row.challan?.order?.geofence?.firm_name ?? '—'}</TableCell><TableCell>{row.subtotal}</TableCell><TableCell>{row.discount}</TableCell><TableCell>{row.tax}</TableCell><TableCell>{row.total}</TableCell><TableCell>{row.paid_amount}</TableCell><TableCell>{row.status}</TableCell></TableRow>)}
      {!rows.length && !isLoading && <TableRow><TableCell colSpan={11} align="center">No invoices found.</TableCell></TableRow>}
    </TableBody></Table></Box><TablePagination component="div" page={page} count={data?.data.total ?? 0} rowsPerPage={10} rowsPerPageOptions={[10]} onPageChange={(_, next) => setPage(next)} /></Card>
  </DashboardContent>;
}
