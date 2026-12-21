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
import { toast } from 'react-toastify';
import { DashboardContent } from 'src/layouts/dashboard';
import { getCurrentCompanyId } from 'src/utils/auth';
import { useGetDeliveryChallansQuery, useLazyPrintDeliveryChallanQuery } from '../../../../redux/service/deliveryDocumentService';

export default function DeliveryChallanView() {
  const [page, setPage] = useState(0);
  const companyId = getCurrentCompanyId();
  const { data, isLoading, isError, refetch } = useGetDeliveryChallansQuery({ company_id: companyId, page: page + 1, per_page: 10 }, { skip: !companyId });
  const [printChallan, { isFetching: printing }] = useLazyPrintDeliveryChallanQuery();
  const rows = data?.data.data ?? [];
  const handlePrint = async (id: number) => {
    if (!companyId) return;
    const printWindow = window.open('', '_blank');
    if (!printWindow) { toast.error('Allow pop-ups to open the delivery challan.'); return; }
    printWindow.document.title = 'Preparing delivery challan…';
    try {
      const pdf = await printChallan({ id, company_id: companyId }).unwrap();
      const pdfUrl = URL.createObjectURL(pdf);
      printWindow.location.href = pdfUrl;
      window.setTimeout(() => URL.revokeObjectURL(pdfUrl), 60_000);
    } catch {
      printWindow.close();
      toast.error('Could not open the delivery challan PDF.');
    }
  };
  return <DashboardContent>
    <Box sx={{ mb: 4, display: 'flex', alignItems: 'center' }}><Typography variant="h4" sx={{ flexGrow: 1 }}>Delivery Challans</Typography><Button component={RouterLink} to="/create/delivery-challan" variant="contained">Create Challan</Button></Box>
    {!companyId && <Alert severity="warning" sx={{ mb: 2 }}>Select a company to view delivery challans.</Alert>}
    {isError && <Alert severity="error" sx={{ mb: 2 }} action={<Button color="inherit" onClick={() => refetch()}>Retry</Button>}>Could not load delivery challans. Check that the backend route is available.</Alert>}
    <Card><Box sx={{ overflowX: 'auto' }}><Table sx={{ minWidth: 900 }}><TableHead><TableRow>{['Challan #', 'Date', 'Order', 'Customer', 'Items', 'Receiver', 'Vehicle', 'Status', 'Action'].map((label) => <TableCell key={label}>{label}</TableCell>)}</TableRow></TableHead><TableBody>
      {rows.map((row) => <TableRow key={row.id} hover><TableCell>{row.challan_number}</TableCell><TableCell>{row.challan_date}</TableCell><TableCell>{row.order?.order_number ?? `#${row.order_id}`}</TableCell><TableCell>{row.order?.geofence?.firm_name ?? '—'}</TableCell><TableCell>{row.items?.length ?? 0}</TableCell><TableCell>{row.receiver_name || '—'}</TableCell><TableCell>{row.vehicle_number || '—'}</TableCell><TableCell>{row.status}</TableCell><TableCell><Button size="small" disabled={printing} onClick={() => handlePrint(row.id)}>Print</Button></TableCell></TableRow>)}
      {!rows.length && !isLoading && <TableRow><TableCell colSpan={9} align="center">No delivery challans found.</TableCell></TableRow>}
    </TableBody></Table></Box><TablePagination component="div" page={page} count={data?.data.total ?? 0} rowsPerPage={10} rowsPerPageOptions={[10]} onPageChange={(_, next) => setPage(next)} /></Card>
  </DashboardContent>;
}
