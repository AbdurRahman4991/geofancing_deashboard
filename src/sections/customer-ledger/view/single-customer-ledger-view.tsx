import { useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { DashboardContent } from 'src/layouts/dashboard';
import { getCurrentCompanyId } from 'src/utils/auth';
import { useExportCustomerLedgerPdfMutation, useGetCustomerLedgerDetailQuery, type CustomerLedgerDetail } from '../../../../redux/service/customerLedgerService';

const money = (value: number | string) => Number(value || 0).toFixed(2);
const unwrap = (value: { message?: string; data: CustomerLedgerDetail } | CustomerLedgerDetail | undefined): CustomerLedgerDetail | undefined => value && 'data' in value ? value.data : value as CustomerLedgerDetail | undefined;

export default function SingleCustomerLedgerView() {
  const companyId = getCurrentCompanyId();
  const { customerId: customerIdParam } = useParams();
  const customerId = Number(customerIdParam);
  const [fromInput, setFromInput] = useState('');
  const [toInput, setToInput] = useState('');
  const [period, setPeriod] = useState<{ from?: string; to?: string }>({});
  const { data, isLoading, isError, refetch } = useGetCustomerLedgerDetailQuery({ customerId, company_id: companyId, ...period }, { skip: !companyId || !customerId });
  const [exportPdf, { isLoading: isExporting, isError: isExportError }] = useExportCustomerLedgerPdfMutation();
  const ledger = unwrap(data);
  const handlePdfDownload = async () => {
    try {
      const file = await exportPdf({ customerId, company_id: companyId, ...period }).unwrap();
      const url = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.href = url;
      link.download = `customer_ledger_${customerId}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Could not download the customer ledger PDF.', error);
    }
  };

  return <DashboardContent>
    <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 2 }}><Typography variant="h4" sx={{ flexGrow: 1 }}>Customer Ledger</Typography>{ledger && <Button variant="contained" onClick={handlePdfDownload} disabled={isExporting || !companyId}>{isExporting ? 'Preparing PDF...' : 'Download PDF'}</Button>}<Button component={RouterLink} to="/customers-ledger">All customers</Button></Box>
    {isExportError && <Alert severity="error" sx={{ mb: 2 }}>Could not download the customer ledger PDF. Please try again.</Alert>}
    {!companyId && <Alert severity="warning" sx={{ mb: 2 }}>Select a company to view customer ledger.</Alert>}
    {isError && <Alert severity="error" sx={{ mb: 2 }} action={<Button color="inherit" onClick={() => refetch()}>Retry</Button>}>Could not load this customer ledger.</Alert>}
    {ledger && <>
      <Card sx={{ p: 2, mb: 2 }}><Typography variant="h6">{ledger.customer.firm_name}</Typography><Typography variant="body2" color="text.secondary">{ledger.customer.customer_code || 'No customer code'}{ledger.customer.address ? ` · ${ledger.customer.address}` : ''}</Typography></Card>
      <Card sx={{ p: 2, mb: 2 }}><Stack component="form" direction={{ xs: 'column', sm: 'row' }} spacing={2} onSubmit={(event) => { event.preventDefault(); setPeriod({ from: fromInput || undefined, to: toInput || undefined }); }}><TextField label="From" type="date" value={fromInput} onChange={(event) => setFromInput(event.target.value)} InputLabelProps={{ shrink: true }} /><TextField label="To" type="date" value={toInput} onChange={(event) => setToInput(event.target.value)} InputLabelProps={{ shrink: true }} /><Button type="submit" variant="contained">Apply dates</Button><Button onClick={() => { setFromInput(''); setToInput(''); setPeriod({}); }}>Clear</Button></Stack></Card>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 2 }}><Card sx={{ p: 2, flex: 1 }}><Typography variant="body2" color="text.secondary">Opening balance</Typography><Typography variant="h6">{money(ledger.opening_balance)}</Typography></Card><Card sx={{ p: 2, flex: 1 }}><Typography variant="body2" color="text.secondary">Closing balance</Typography><Typography variant="h6">{money(ledger.closing_balance)}</Typography></Card></Stack>
      <Card><Box sx={{ overflowX: 'auto' }}><Table sx={{ minWidth: 750 }}><TableHead><TableRow>{['Date', 'Type', 'Reference', 'Invoice', 'Debit', 'Credit', 'Balance'].map((label) => <TableCell key={label}>{label}</TableCell>)}</TableRow></TableHead><TableBody>
        {ledger.transactions.map((entry, index) => <TableRow key={`${entry.type}-${entry.invoice_id}-${entry.date}-${entry.reference}-${index}`}><TableCell>{entry.date}</TableCell><TableCell sx={{ textTransform: 'capitalize' }}>{entry.type.replace(/_/g, ' ')}</TableCell><TableCell>{entry.reference || '—'}</TableCell><TableCell>{entry.invoice_number || `#${entry.invoice_id}`}</TableCell><TableCell>{money(entry.debit)}</TableCell><TableCell>{money(entry.credit)}</TableCell><TableCell>{money(entry.balance)}</TableCell></TableRow>)}
        {!ledger.transactions.length && <TableRow><TableCell colSpan={7} align="center">No transactions in this period.</TableCell></TableRow>}
      </TableBody></Table></Box></Card>
    </>}
    {isLoading && <Typography sx={{ mt: 2 }}>Loading customer ledger…</Typography>}
  </DashboardContent>;
}
