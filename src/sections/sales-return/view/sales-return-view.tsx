import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { DashboardContent } from 'src/layouts/dashboard';
import { getCurrentCompanyId } from 'src/utils/auth';
import { useGetSalesReturnQuery, useGetSalesReturnsQuery, type SalesReturn } from '../../../../redux/service/salesReturnService';

const money = (value: number | string) => Number(value || 0).toFixed(2);
const unwrap = (value: { message?: string; data?: SalesReturn } | SalesReturn | undefined): SalesReturn | undefined => value && 'data' in value ? value.data : value as SalesReturn | undefined;

export default function SalesReturnView() {
  const companyId = getCurrentCompanyId();
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<SalesReturn | null>(null);
  const { data, isLoading, isError, refetch } = useGetSalesReturnsQuery({ company_id: companyId, page: page + 1, per_page: 10 }, { skip: !companyId });
  const { data: detailResponse, isLoading: detailLoading, isError: detailError } = useGetSalesReturnQuery({ id: selected?.id ?? 0, company_id: companyId }, { skip: !companyId || !selected });
  const detail = unwrap(detailResponse) ?? selected;
  const rows = data?.data.data ?? [];
  return <DashboardContent>
    <Box sx={{ mb: 4, display: 'flex', alignItems: 'center' }}><Typography variant="h4" sx={{ flexGrow: 1 }}>Sales Returns</Typography><Button component={RouterLink} to="/create/sales-return" variant="contained">Create Sales Return</Button></Box>
    {!companyId && <Alert severity="warning" sx={{ mb: 2 }}>Select a company to view sales returns.</Alert>}
    {isError && <Alert severity="error" sx={{ mb: 2 }} action={<Button color="inherit" onClick={() => refetch()}>Retry</Button>}>Could not load sales returns.</Alert>}
    <Card><Box sx={{ overflowX: 'auto' }}><Table sx={{ minWidth: 850 }}><TableHead><TableRow>{['Return #', 'Date', 'Invoice', 'Warehouse', 'Items', 'Return amount', 'Reason'].map((label) => <TableCell key={label}>{label}</TableCell>)}</TableRow></TableHead><TableBody>
      {rows.map((row) => <TableRow key={row.id} hover sx={{ cursor: 'pointer' }} onClick={() => setSelected(row)}><TableCell>{row.return_number}</TableCell><TableCell>{row.return_date}</TableCell><TableCell>{row.invoice?.invoice_number ?? `#${row.invoice_id}`}</TableCell><TableCell>{row.warehouse?.warehouse_name ?? `#${row.warehouse_id}`}</TableCell><TableCell>{row.items?.length ?? 0}</TableCell><TableCell>{money(row.return_amount)}</TableCell><TableCell>{row.reason || '—'}</TableCell></TableRow>)}
      {!rows.length && !isLoading && <TableRow><TableCell colSpan={7} align="center">No sales returns found.</TableCell></TableRow>}
    </TableBody></Table></Box><TablePagination component="div" page={page} count={data?.data.total ?? 0} rowsPerPage={10} rowsPerPageOptions={[10]} onPageChange={(_, next) => setPage(next)} /></Card>
    <Dialog open={Boolean(selected)} onClose={() => setSelected(null)} fullWidth maxWidth="md"><DialogTitle>Sales return {detail?.return_number}</DialogTitle><DialogContent dividers>{detailLoading ? <Typography>Loading…</Typography> : detailError ? <Alert severity="error">Could not load return details.</Alert> : detail && <>
      <Typography variant="body2" sx={{ mb: 2 }}>Invoice {detail.invoice?.invoice_number ?? `#${detail.invoice_id}`} · Warehouse {detail.warehouse?.warehouse_name ?? `#${detail.warehouse_id}`} · {detail.return_date}</Typography>
      {detail.reason && <Typography sx={{ mb: 2 }}>{detail.reason}</Typography>}
      <Table size="small"><TableHead><TableRow><TableCell>Product</TableCell><TableCell>Quantity</TableCell><TableCell>Unit price</TableCell><TableCell>Line total</TableCell></TableRow></TableHead><TableBody>{detail.items.map((item) => <TableRow key={item.id}><TableCell>{item.product?.product_name ?? `Product #${item.product_id}`}</TableCell><TableCell>{item.quantity}</TableCell><TableCell>{money(item.unit_price)}</TableCell><TableCell>{money(item.line_total)}</TableCell></TableRow>)}</TableBody></Table>
      <Typography sx={{ mt: 2 }} fontWeight="bold">Return amount: {money(detail.return_amount)}</Typography>
    </>}</DialogContent><DialogActions><Button onClick={() => setSelected(null)}>Close</Button></DialogActions></Dialog>
  </DashboardContent>;
}
