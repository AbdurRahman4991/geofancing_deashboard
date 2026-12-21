import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { toast } from 'react-toastify';
import { DashboardContent } from 'src/layouts/dashboard';
import { getCurrentCompanyId } from 'src/utils/auth';
import { useGetInvoicesQuery, useGetInvoicePaymentsQuery, useLazyPrintInvoiceQuery, useRecordInvoicePaymentMutation, type Invoice } from '../../../../redux/service/deliveryDocumentService';

const money = (value: number | string) => Number(value || 0).toFixed(2);
const paymentMethods = [
  ['cash', 'Cash'], ['bank_transfer', 'Bank transfer'], ['mobile_banking', 'Mobile banking'],
  ['card', 'Card'], ['cheque', 'Cheque'], ['other', 'Other'],
];

export default function InvoiceView() {
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<Invoice | null>(null);
  const [dialog, setDialog] = useState<'history' | 'record' | null>(null);
  const [amount, setAmount] = useState('');
  const [paymentError, setPaymentError] = useState('');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().slice(0, 10));
  const [method, setMethod] = useState('cash');
  const [reference, setReference] = useState('');
  const [notes, setNotes] = useState('');
  const companyId = getCurrentCompanyId();
  const { data, isLoading, isError, refetch } = useGetInvoicesQuery({ company_id: companyId, page: page + 1, per_page: 10 }, { skip: !companyId });
  const rows = data?.data.data ?? [];
  const { data: paymentData, isLoading: paymentsLoading, isError: paymentsError } = useGetInvoicePaymentsQuery(
    { invoiceId: selected?.id ?? 0, company_id: companyId ?? '' },
    { skip: !companyId || dialog !== 'history' || !selected }
  );
  const [recordPayment, { isLoading: saving }] = useRecordInvoicePaymentMutation();
  const [printInvoice, { isFetching: printing }] = useLazyPrintInvoiceQuery();
  const openDialog = (invoice: Invoice, mode: 'history' | 'record') => {
    setSelected(invoice);
    setDialog(mode);
    setAmount('');
    setPaymentError('');
    setPaymentDate(new Date().toISOString().slice(0, 10));
    setMethod('cash');
    setReference('');
    setNotes('');
  };
  const closeDialog = () => { setDialog(null); setSelected(null); setPaymentError(''); };
  const handlePrint = async (invoiceId: number) => {
    if (!companyId) return;
    const printWindow = window.open('', '_blank');
    if (!printWindow) { toast.error('Allow pop-ups to open the invoice.'); return; }
    printWindow.document.title = 'Preparing invoice…';
    try {
      const pdf = await printInvoice({ id: invoiceId, company_id: companyId }).unwrap();
      const pdfUrl = URL.createObjectURL(pdf);
      printWindow.location.href = pdfUrl;
      window.setTimeout(() => URL.revokeObjectURL(pdfUrl), 60_000);
    } catch {
      printWindow.close();
      toast.error('Could not open the invoice PDF.');
    }
  };
  const submitPayment = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!companyId || !selected) return;
    try {
      await recordPayment({
        invoiceId: selected.id, company_id: companyId, amount: Number(amount), payment_date: paymentDate,
        payment_method: method, reference_number: reference || undefined, notes: notes || undefined,
      }).unwrap();
      toast.success('Payment recorded');
      closeDialog();
    } catch (error: any) {
      const amountErrors = error?.data?.errors?.amount;
      const message = error?.data?.message || (Array.isArray(amountErrors) ? amountErrors[0] : '') || 'Could not record payment';
      setPaymentError(message);
      toast.error(message);
    }
  };
  const balance = selected ? Number(selected.balance_due ?? Math.max(0, Number(selected.total) - Number(selected.paid_amount) - Number(selected.returned_amount ?? 0))) : 0;

  return <DashboardContent>
    <Box sx={{ mb: 4, display: 'flex', alignItems: 'center' }}><Typography variant="h4" sx={{ flexGrow: 1 }}>Invoices</Typography><Button component={RouterLink} to="/create/invoice" variant="contained">Create Invoice</Button></Box>
    {!companyId && <Alert severity="warning" sx={{ mb: 2 }}>Select a company to view invoices.</Alert>}
    {isError && <Alert severity="error" sx={{ mb: 2 }} action={<Button color="inherit" onClick={() => refetch()}>Retry</Button>}>Could not load invoices. Check that the backend route is available.</Alert>}
    <Card><Box sx={{ overflowX: 'auto' }}><Table sx={{ minWidth: 1250 }}><TableHead><TableRow>{['Invoice #', 'Date', 'Challan #', 'Order', 'Customer', 'Subtotal', 'Discount', 'Tax', 'Total', 'Paid', 'Returned', 'Balance due', 'Returns', 'Status', 'Payments'].map((label) => <TableCell key={label}>{label}</TableCell>)}</TableRow></TableHead><TableBody>
      {rows.map((row) => {
        const outstanding = Number(row.balance_due ?? Math.max(0, Number(row.total) - Number(row.paid_amount) - Number(row.returned_amount ?? 0)));
        return <TableRow key={row.id} hover>
          <TableCell>{row.invoice_number}</TableCell><TableCell>{row.invoice_date}</TableCell><TableCell>{row.challan?.challan_number ?? `#${row.delivery_challan_id}`}</TableCell><TableCell>{row.challan?.order?.order_number ?? '—'}</TableCell><TableCell>{row.challan?.order?.geofence?.firm_name ?? '—'}</TableCell><TableCell>{money(row.subtotal)}</TableCell><TableCell>{money(row.discount)}</TableCell><TableCell>{money(row.tax)}</TableCell><TableCell>{money(row.total)}</TableCell><TableCell>{money(row.paid_amount)}</TableCell><TableCell>{money(row.returned_amount)}</TableCell><TableCell>{money(outstanding)}</TableCell><TableCell>{(row.sales_returns?.length ?? 0) ? <Stack spacing={0.5}>{row.sales_returns!.map((salesReturn) => <Typography key={salesReturn.id} variant="caption" title={salesReturn.reason ?? undefined}>{salesReturn.return_number} · {money(salesReturn.return_amount)}</Typography>)}</Stack> : '—'}</TableCell><TableCell><Chip size="small" label={row.status} color={row.status === 'paid' ? 'success' : row.status === 'partial' ? 'warning' : 'default'} /></TableCell>
          <TableCell><Stack direction="row" spacing={1}><Button size="small" onClick={() => handlePrint(row.id)} disabled={printing}>Print</Button><Button size="small" onClick={() => openDialog(row, 'history')}>History</Button>{outstanding > 0 && <Button size="small" variant="outlined" onClick={() => openDialog(row, 'record')}>Record</Button>}</Stack></TableCell>
        </TableRow>;
      })}
      {!rows.length && !isLoading && <TableRow><TableCell colSpan={15} align="center">No invoices found.</TableCell></TableRow>}
    </TableBody></Table></Box><TablePagination component="div" page={page} count={data?.data.total ?? 0} rowsPerPage={10} rowsPerPageOptions={[10]} onPageChange={(_, next) => setPage(next)} /></Card>

    <Dialog open={Boolean(dialog)} onClose={closeDialog} fullWidth maxWidth="sm">
      {dialog === 'history' ? <>
        <DialogTitle>Payment history · {selected?.invoice_number}</DialogTitle>
        <DialogContent dividers>
          {paymentsError && <Alert severity="error">Could not load payment history.</Alert>}
          {paymentsLoading ? <Typography>Loading payments…</Typography> : <>
            <Typography variant="body2" sx={{ mb: 2 }}>Total {money(selected?.total ?? 0)} · Paid {money(selected?.paid_amount ?? 0)} · Balance {money(balance)}</Typography>
            {(paymentData?.data.data ?? []).length ? <Stack spacing={1.5}>{paymentData!.data.data.map((payment) => <Card key={payment.id} variant="outlined" sx={{ p: 1.5 }}>
              <Stack direction="row" justifyContent="space-between" spacing={2}><Typography fontWeight="bold">{money(payment.amount)} · {payment.payment_method.replace(/_/g, ' ')}</Typography><Typography variant="body2">{payment.payment_date}</Typography></Stack>
              {payment.reference_number && <Typography variant="body2">Reference: {payment.reference_number}</Typography>}
              {(payment.receivedBy?.name || payment.notes) && <Typography variant="body2" color="text.secondary">{payment.receivedBy?.name}{payment.receivedBy?.name && payment.notes ? ' · ' : ''}{payment.notes}</Typography>}
            </Card>)}</Stack> : !paymentsLoading && <Typography color="text.secondary">No payments recorded yet.</Typography>}
          </>}
        </DialogContent>
        <DialogActions><Button onClick={closeDialog}>Close</Button>{balance > 0 && <Button variant="contained" onClick={() => setDialog('record')}>Record payment</Button>}</DialogActions>
      </> : <Box component="form" onSubmit={submitPayment}>
        <DialogTitle>Record payment · {selected?.invoice_number}</DialogTitle>
        <DialogContent><Stack spacing={2} sx={{ pt: 1 }}>
          <Alert severity="info">Outstanding balance: {money(balance)}</Alert>
          {paymentError && <Alert severity="error">{paymentError}</Alert>}
          <TextField label="Amount" type="number" value={amount} onChange={(event) => { setAmount(event.target.value); setPaymentError(''); }} required error={Boolean(paymentError)} helperText={paymentError || `Maximum payment: ${money(balance)}`} inputProps={{ min: 0.01, max: balance, step: '0.01' }} />
          <TextField label="Payment date" type="date" value={paymentDate} onChange={(event) => setPaymentDate(event.target.value)} required InputLabelProps={{ shrink: true }} />
          <TextField select label="Payment method" value={method} onChange={(event) => setMethod(event.target.value)} required>{paymentMethods.map(([value, label]) => <MenuItem key={value} value={value}>{label}</MenuItem>)}</TextField>
          <TextField label="Reference number" value={reference} onChange={(event) => setReference(event.target.value)} />
          <TextField label="Notes" value={notes} onChange={(event) => setNotes(event.target.value)} multiline minRows={2} />
        </Stack></DialogContent>
        <DialogActions><Button onClick={closeDialog} disabled={saving}>Cancel</Button><Button type="submit" variant="contained" disabled={saving || !amount || Number(amount) <= 0 || Number(amount) > balance}>{saving ? 'Saving…' : 'Save payment'}</Button></DialogActions>
      </Box>}
    </Dialog>
  </DashboardContent>;
}
