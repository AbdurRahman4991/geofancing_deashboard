import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { toast } from 'react-toastify';
import { DashboardContent } from 'src/layouts/dashboard';
import { getCurrentCompanyId } from 'src/utils/auth';
import { useGetInvoicesQuery } from '../../../../redux/service/deliveryDocumentService';
import { useCreateSalesReturnMutation } from '../../../../redux/service/salesReturnService';

export default function CreateSalesReturn() {
  const companyId = getCurrentCompanyId();
  const navigate = useNavigate();
  const [invoiceId, setInvoiceId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [reason, setReason] = useState('');
  const [quantities, setQuantities] = useState<Record<number, string>>({});
  const { data: invoicesResponse, isLoading: invoicesLoading } = useGetInvoicesQuery({ company_id: companyId, per_page: 100 }, { skip: !companyId });
  const invoice = invoicesResponse?.data.data.find((item) => item.id === Number(invoiceId));
  const alreadyReturned = useMemo(() => {
    const totals: Record<number, number> = {};
    (invoice?.sales_returns ?? []).forEach((item) => item.items.forEach((line) => { totals[line.invoice_item_id] = (totals[line.invoice_item_id] ?? 0) + Number(line.quantity); }));
    return totals;
  }, [invoice]);
  const [createReturn, { isLoading: saving }] = useCreateSalesReturnMutation();
  const selectedItems = (invoice?.items ?? []).map((item) => ({ invoice_item_id: item.id, quantity: Number(quantities[item.id] || 0) })).filter((item) => item.quantity > 0);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!companyId || !invoice || !selectedItems.length) return;
    try {
      await createReturn({ invoiceId: invoice.id, company_id: companyId, return_date: date, reason: reason.trim() || undefined, items: selectedItems }).unwrap();
      toast.success('Sales return created and stock updated');
      navigate('/sales-return');
    } catch (error: any) {
      const firstError = Object.values(error?.data?.errors ?? {})[0];
      toast.error(error?.data?.message || (Array.isArray(firstError) ? firstError[0] : '') || 'Could not create sales return');
    }
  };
  return <DashboardContent><Box sx={{ mb: 3 }}><Typography variant="h4">Create Sales Return</Typography></Box><Card sx={{ p: 3, maxWidth: 900 }}><Box component="form" onSubmit={submit}><Stack spacing={2.5}>
    {!companyId && <Alert severity="warning">Select a company before creating a return.</Alert>}
    <TextField select label="Invoice" value={invoiceId} onChange={(event) => { setInvoiceId(event.target.value); setQuantities({}); }} required disabled={invoicesLoading || !invoicesResponse?.data.data.length} helperText={!invoicesLoading && !invoicesResponse?.data.data.length ? 'No invoices found.' : undefined}>
      {(invoicesResponse?.data.data ?? []).map((item) => <MenuItem key={item.id} value={item.id}>{item.invoice_number} · {item.challan?.order?.geofence?.firm_name ?? `Invoice #${item.id}`} · Returned {Number(item.returned_amount ?? 0).toFixed(2)} · Due {Number(item.balance_due ?? Math.max(0, Number(item.total) - Number(item.paid_amount) - Number(item.returned_amount ?? 0))).toFixed(2)} · {item.sales_returns?.length ?? 0} return(s)</MenuItem>)}
    </TextField>
    {invoice && <Box><Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>Invoice {invoice.invoice_number} · Total {Number(invoice.total).toFixed(2)} · Returned {Number(invoice.returned_amount ?? 0).toFixed(2)} · Balance due {Number(invoice.balance_due ?? Math.max(0, Number(invoice.total) - Number(invoice.paid_amount) - Number(invoice.returned_amount ?? 0))).toFixed(2)}</Typography>{(invoice.sales_returns?.length ?? 0) > 0 && <Stack spacing={1} sx={{ mb: 2 }}>{invoice.sales_returns!.map((salesReturn) => <Alert key={salesReturn.id} severity="info">{salesReturn.return_number} · {salesReturn.return_date} · Amount {Number(salesReturn.return_amount).toFixed(2)}{salesReturn.reason ? ` · ${salesReturn.reason}` : ''}</Alert>)}</Stack>}<Typography variant="subtitle1" sx={{ mb: 1 }}>Choose returned quantities</Typography><Stack spacing={1.5}>{invoice.items.map((item) => {
      const remaining = Math.max(0, Number(item.quantity) - (alreadyReturned[item.id] ?? 0));
      return <TextField key={item.id} label={`${item.product?.product_name ?? `Product #${item.product_id}`} · available ${remaining}`} type="number" value={quantities[item.id] ?? ''} onChange={(event) => setQuantities({ ...quantities, [item.id]: event.target.value })} inputProps={{ min: 0, max: remaining, step: '0.001' }} disabled={remaining <= 0} />;
    })}</Stack><Alert severity="info" sx={{ mt: 2 }}>Returned items are added back to the warehouse assigned to the invoice delivery challan. The backend calculates the return amount and updates invoice balance.</Alert></Box>}
    <TextField label="Return date" type="date" value={date} onChange={(event) => setDate(event.target.value)} required InputLabelProps={{ shrink: true }} />
    <TextField label="Reason" value={reason} onChange={(event) => setReason(event.target.value)} multiline minRows={2} />
    <Stack direction="row" spacing={1}><Button type="submit" variant="contained" disabled={saving || !invoice || !selectedItems.length}>{saving ? 'Saving…' : 'Create return'}</Button><Button onClick={() => navigate('/sales-return')}>Cancel</Button></Stack>
  </Stack></Box></Card></DashboardContent>;
}
