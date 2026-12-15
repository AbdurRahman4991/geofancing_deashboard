import { useState } from 'react';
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
import { useGetDeliveryChallansQuery, useCreateInvoiceMutation } from '../../../../redux/service/deliveryDocumentService';

export default function CreateInvoice() {
  const companyId = getCurrentCompanyId();
  const navigate = useNavigate();
  const { data, isLoading } = useGetDeliveryChallansQuery({ company_id: companyId, per_page: 100 }, { skip: !companyId });
  const unbilled = (data?.data.data ?? []).filter((challan) => !challan.invoice);
  const [challanId, setChallanId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [discount, setDiscount] = useState('0');
  const [tax, setTax] = useState('0');
  const [notes, setNotes] = useState('');
  const [createInvoice, { isLoading: saving }] = useCreateInvoiceMutation();
  const challan = unbilled.find((item) => item.id === Number(challanId));
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!companyId || !challan) return;
    try {
      await createInvoice({ challanId: challan.id, company_id: companyId, invoice_date: date, discount: Number(discount), tax: Number(tax), notes }).unwrap();
      toast.success('Invoice created');
      navigate('/invoice');
    } catch (error: any) { const firstError = Object.values(error?.data?.errors ?? {})[0]; toast.error(error?.data?.message || (Array.isArray(firstError) ? firstError[0] : '') || 'Could not create invoice'); }
  };
  return <DashboardContent><Box sx={{ mb: 3 }}><Typography variant="h4">Create Invoice</Typography></Box><Card sx={{ p: 3, maxWidth: 760 }}><Box component="form" onSubmit={submit}><Stack spacing={2.5}>
    {!companyId && <Alert severity="warning">Select a company before creating an invoice.</Alert>}
    <TextField select label="Unbilled delivery challan" value={challanId} onChange={(e) => setChallanId(e.target.value)} required disabled={isLoading || !unbilled.length} helperText={!isLoading && !unbilled.length ? 'No unbilled challans found.' : undefined}>
      {unbilled.map((item) => <MenuItem key={item.id} value={item.id}>{item.challan_number} — {item.order?.geofence?.firm_name ?? `Order #${item.order_id}`}</MenuItem>)}
    </TextField>
    {challan && <Box><Typography variant="subtitle1">Items to invoice</Typography>{challan.items.map((item) => <Typography key={item.id} variant="body2">{item.product?.product_name ?? `Product #${item.product_id}`} × {item.quantity}</Typography>)}<Alert severity="info" sx={{ mt: 1 }}>The backend calculates subtotal from the order prices when it creates the invoice.</Alert></Box>}
    <TextField label="Invoice date" type="date" value={date} onChange={(e) => setDate(e.target.value)} InputLabelProps={{ shrink: true }} />
    <TextField label="Discount (amount)" type="number" value={discount} onChange={(e) => setDiscount(e.target.value)} inputProps={{ min: 0, step: '0.01' }} />
    <TextField label="Tax (amount)" type="number" value={tax} onChange={(e) => setTax(e.target.value)} inputProps={{ min: 0, step: '0.01' }} />
    <TextField label="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} multiline minRows={3} />
    <Stack direction="row" spacing={1}><Button type="submit" variant="contained" disabled={saving || !challan}>Create invoice</Button><Button onClick={() => navigate('/invoice')}>Cancel</Button></Stack>
  </Stack></Box></Card></DashboardContent>;
}
