import { useState } from 'react';
import { Alert, Button, Card, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, Tabs, Tab, TextField, Typography } from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { DashboardContent } from 'src/layouts/dashboard';
import { useGetUsersQuery } from '../../../../../redux/service/userSlice';
import { useCollectMealPaymentMutation, useGenerateMealBillMutation, useGetMealBillTransactionsQuery, useGetMealBillsQuery, useRecordMealAdvanceMutation, useRefundMealPaymentMutation, type MealBill, type MealBillStatus, type MealTransactionType } from '../../../../../redux/service/mealBillingService';

const PAGE_SIZE = 10;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
type Action = 'generate' | 'advance' | 'collect' | 'refund' | null;

function errorText(error: any, fallback: string) {
  const errors = error?.data?.errors;
  const first = errors && Object.values(errors).flat().find(Boolean);
  return (typeof first === 'string' ? first : null) || error?.data?.message || fallback;
}

export default function MealBillingView() {
  const today = new Date();
  const [tab, setTab] = useState(0);
  const [page, setPage] = useState(0);
  const [transactionPage, setTransactionPage] = useState(0);
  const [year, setYear] = useState('');
  const [month, setMonth] = useState('');
  const [status, setStatus] = useState('');
  const [userId, setUserId] = useState('');
  const [transactionType, setTransactionType] = useState('');
  const { data: usersResponse, isLoading: usersLoading } = useGetUsersQuery({ page: 1, per_page: 100 });
  const users = usersResponse?.data ?? [];
  const [action, setAction] = useState<Action>(null);
  const [selectedBill, setSelectedBill] = useState<MealBill | null>(null);
  const [form, setForm] = useState({ user_id: '', company_id: '', year: String(today.getFullYear()), month: String(today.getMonth() + 1), amount: '', payment_method: '', reference: '', notes: '' });
  const [generate, { isLoading: generating }] = useGenerateMealBillMutation();
  const [advance, { isLoading: advancing }] = useRecordMealAdvanceMutation();
  const [collect, { isLoading: collecting }] = useCollectMealPaymentMutation();
  const [refund, { isLoading: refunding }] = useRefundMealPaymentMutation();
  const isSaving = generating || advancing || collecting || refunding;

  const billParams = { page: page + 1, per_page: PAGE_SIZE, ...(year ? { year: Number(year) } : {}), ...(month ? { month: Number(month) } : {}), ...(status ? { status: status as MealBillStatus } : {}), ...(userId ? { user_id: Number(userId) } : {}) };
  const { data: billsResponse, isLoading: billsLoading, isFetching: billsFetching, isError: billsError, refetch: refetchBills } = useGetMealBillsQuery(billParams);
  const { data: transactionsResponse, isLoading: transactionsLoading, isFetching: transactionsFetching, isError: transactionsError, refetch: refetchTransactions } = useGetMealBillTransactionsQuery({ page: transactionPage + 1, per_page: PAGE_SIZE, ...(transactionType ? { type: transactionType as MealTransactionType } : {}), ...(userId ? { user_id: Number(userId) } : {}) });
  const bills = billsResponse?.data.data ?? [];
  const transactions = transactionsResponse?.data.data ?? [];

  const openAction = (nextAction: Exclude<Action, null>, bill?: MealBill) => {
    setSelectedBill(bill ?? null);
    setForm({ user_id: bill ? String(bill.user_id) : '', company_id: '', year: String(bill?.year ?? today.getFullYear()), month: String(bill?.month ?? today.getMonth() + 1), amount: '', payment_method: '', reference: '', notes: '' });
    setAction(nextAction);
  };

  const submitAction = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      if (action === 'generate') {
        await generate({ ...(form.user_id ? { user_id: Number(form.user_id) } : {}), ...(form.company_id ? { company_id: Number(form.company_id) } : {}), year: Number(form.year), month: Number(form.month) }).unwrap();
        toast.success('Meal bill generated');
      } else if (action === 'advance') {
        await advance({ ...(form.user_id ? { user_id: Number(form.user_id) } : {}), ...(form.company_id ? { company_id: Number(form.company_id) } : {}), amount: Number(form.amount), payment_method: form.payment_method || undefined, reference: form.reference || undefined, notes: form.notes || undefined }).unwrap();
        toast.success('Meal advance recorded');
      } else if (selectedBill && (action === 'collect' || action === 'refund')) {
        const data = { amount: Number(form.amount), payment_method: form.payment_method || undefined, reference: form.reference || undefined, notes: form.notes || undefined };
        if (action === 'collect') { await collect({ id: selectedBill.id, data }).unwrap(); toast.success('Payment collected'); }
        else { await refund({ id: selectedBill.id, data }).unwrap(); toast.success('Refund recorded'); }
      }
      setAction(null);
    } catch (error: any) { toast.error(errorText(error, 'Unable to complete meal billing action')); }
  };

  const actionTitle = action === 'generate' ? 'Generate meal bill' : action === 'advance' ? 'Record meal advance' : action === 'collect' ? 'Collect payment' : 'Refund payment';

  return <DashboardContent>
    <Typography variant="h4" sx={{ mb: 3 }}>Meal Billing</Typography>
    <Card>
      <Tabs value={tab} onChange={(_, value) => setTab(value)} sx={{ px: 2, borderBottom: 1, borderColor: 'divider' }}><Tab label="Bills" /><Tab label="Transactions" /></Tabs>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} sx={{ p: 2 }}>
        <TextField size="small" type="number" label="Year" value={year} onChange={(event) => { setYear(event.target.value); setPage(0); }} sx={{ width: 130 }} />
        <TextField select size="small" label="Month" value={month} onChange={(event) => { setMonth(event.target.value); setPage(0); }} sx={{ minWidth: 150 }}><MenuItem value="">All months</MenuItem>{MONTHS.map((label, index) => <MenuItem key={label} value={String(index + 1)}>{label}</MenuItem>)}</TextField>
        <TextField select size="small" label="User" value={userId} onChange={(event) => { setUserId(event.target.value); setPage(0); setTransactionPage(0); }} sx={{ minWidth: 200 }}><MenuItem value="">All users</MenuItem>{users.map((user) => <MenuItem key={user.id} value={String(user.id)}>{user.name ?? user.employee?.name ?? user.email}</MenuItem>)}</TextField>
        {tab === 0 ? <><TextField select size="small" label="Status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(0); }} sx={{ minWidth: 140 }}><MenuItem value="">All statuses</MenuItem>{(['due', 'partial', 'paid', 'credit'] as MealBillStatus[]).map((value) => <MenuItem key={value} value={value}>{value}</MenuItem>)}</TextField><Button variant="contained" onClick={() => openAction('generate')}>Generate bill</Button><Button variant="outlined" onClick={() => openAction('advance')}>Record advance</Button></> : <TextField select size="small" label="Transaction type" value={transactionType} onChange={(event) => { setTransactionType(event.target.value); setTransactionPage(0); }} sx={{ minWidth: 170 }}><MenuItem value="">All transactions</MenuItem>{(['advance', 'bill_charge', 'collection', 'refund'] as MealTransactionType[]).map((value) => <MenuItem key={value} value={value}>{value.replace('_', ' ')}</MenuItem>)}</TextField>}
      </Stack>

      {tab === 0 ? <>
        {billsError && <Alert severity="error" sx={{ mx: 2, mb: 2 }} action={<Button color="inherit" size="small" onClick={() => refetchBills()}>Retry</Button>}>Unable to load meal bills.</Alert>}
        <TableContainer><Table sx={{ minWidth: 1050 }}><TableHead><TableRow>{['Employee', 'Month', 'Normal qty', 'VIP qty', 'Charge', 'Opening balance', 'Paid', 'Balance', 'Status', 'Actions'].map((label) => <TableCell key={label}>{label}</TableCell>)}</TableRow></TableHead><TableBody>
          {bills.map((bill) => <TableRow key={bill.id} hover><TableCell>{bill.user?.name ?? `User #${bill.user_id}`}</TableCell><TableCell>{MONTHS[bill.month - 1]} {bill.year}</TableCell><TableCell>{bill.normal_quantity}</TableCell><TableCell>{bill.vip_quantity}</TableCell><TableCell>{Number(bill.total_amount).toFixed(2)}</TableCell><TableCell>{Number(bill.opening_balance).toFixed(2)}</TableCell><TableCell>{Number(bill.paid_amount).toFixed(2)}</TableCell><TableCell>{Number(bill.closing_balance).toFixed(2)}</TableCell><TableCell sx={{ textTransform: 'capitalize' }}>{bill.status}</TableCell><TableCell><Stack direction="row" spacing={1}><Button size="small" onClick={() => openAction('collect', bill)}>Collect</Button><Button size="small" color="warning" onClick={() => openAction('refund', bill)}>Refund</Button></Stack></TableCell></TableRow>)}
          {(billsLoading || billsFetching) && bills.length === 0 && <TableRow><TableCell colSpan={10} align="center" sx={{ py: 4 }}><CircularProgress size={24} /></TableCell></TableRow>}
          {!billsLoading && !billsError && bills.length === 0 && <TableRow><TableCell colSpan={10} align="center" sx={{ py: 4 }}>No meal bills found.</TableCell></TableRow>}
        </TableBody></Table></TableContainer>
        <TablePagination component="div" page={page} count={billsResponse?.data.total ?? 0} rowsPerPage={billsResponse?.data.per_page ?? PAGE_SIZE} onPageChange={(_, nextPage) => setPage(nextPage)} rowsPerPageOptions={[PAGE_SIZE]} />
      </> : <>
        {transactionsError && <Alert severity="error" sx={{ mx: 2, mb: 2 }} action={<Button color="inherit" size="small" onClick={() => refetchTransactions()}>Retry</Button>}>Unable to load meal transactions.</Alert>}
        <TableContainer><Table sx={{ minWidth: 850 }}><TableHead><TableRow>{['Date', 'Employee', 'Type', 'Amount', 'Bill period', 'Payment method', 'Reference', 'Notes'].map((label) => <TableCell key={label}>{label}</TableCell>)}</TableRow></TableHead><TableBody>
          {transactions.map((transaction) => <TableRow key={transaction.id}><TableCell>{transaction.transaction_date}</TableCell><TableCell>{transaction.user?.name ?? `User #${transaction.user_id}`}</TableCell><TableCell sx={{ textTransform: 'capitalize' }}>{transaction.type.replace('_', ' ')}</TableCell><TableCell>{Number(transaction.amount).toFixed(2)}</TableCell><TableCell>{transaction.bill ? `${MONTHS[transaction.bill.month - 1]} ${transaction.bill.year}` : '—'}</TableCell><TableCell>{transaction.payment_method || '—'}</TableCell><TableCell>{transaction.reference || '—'}</TableCell><TableCell>{transaction.notes || '—'}</TableCell></TableRow>)}
          {(transactionsLoading || transactionsFetching) && transactions.length === 0 && <TableRow><TableCell colSpan={8} align="center" sx={{ py: 4 }}><CircularProgress size={24} /></TableCell></TableRow>}
          {!transactionsLoading && !transactionsError && transactions.length === 0 && <TableRow><TableCell colSpan={8} align="center" sx={{ py: 4 }}>No transactions found.</TableCell></TableRow>}
        </TableBody></Table></TableContainer>
        <TablePagination component="div" page={transactionPage} count={transactionsResponse?.data.total ?? 0} rowsPerPage={transactionsResponse?.data.per_page ?? PAGE_SIZE} onPageChange={(_, nextPage) => setTransactionPage(nextPage)} rowsPerPageOptions={[PAGE_SIZE]} />
      </>}
    </Card>

    <Dialog open={Boolean(action)} onClose={() => !isSaving && setAction(null)} fullWidth maxWidth="sm"><DialogTitle>{actionTitle}</DialogTitle><Stack component="form" onSubmit={submitAction}><DialogContent>
      {(action === 'generate' || action === 'advance') && <><TextField select fullWidth label="User (admins only)" value={form.user_id} onChange={(event) => setForm({ ...form, user_id: event.target.value })} disabled={usersLoading} sx={{ mb: 2 }}><MenuItem value="">My account</MenuItem>{users.map((user) => <MenuItem key={user.id} value={String(user.id)}>{user.name ?? user.employee?.name ?? user.email}</MenuItem>)}</TextField><TextField fullWidth type="number" label="Company ID (Super Admin only)" value={form.company_id} onChange={(event) => setForm({ ...form, company_id: event.target.value })} sx={{ mb: 2 }} /></>}
      {action === 'generate' && <><TextField required fullWidth type="number" label="Year" value={form.year} onChange={(event) => setForm({ ...form, year: event.target.value })} sx={{ mb: 2 }} /><TextField required select fullWidth label="Month" value={form.month} onChange={(event) => setForm({ ...form, month: event.target.value })}>{MONTHS.map((label, index) => <MenuItem key={label} value={String(index + 1)}>{label}</MenuItem>)}</TextField></>}
      {(action === 'advance' || action === 'collect' || action === 'refund') && <><TextField required fullWidth type="number" label="Amount" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} inputProps={{ min: 0.01, step: '0.01' }} sx={{ mb: 2 }} /><TextField fullWidth label="Payment method" value={form.payment_method} onChange={(event) => setForm({ ...form, payment_method: event.target.value })} sx={{ mb: 2 }} /><TextField fullWidth label="Reference" value={form.reference} onChange={(event) => setForm({ ...form, reference: event.target.value })} sx={{ mb: 2 }} /><TextField fullWidth multiline minRows={2} label="Notes" value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} /></>}
    </DialogContent><DialogActions sx={{ px: 3, pb: 2 }}><Button onClick={() => setAction(null)} disabled={isSaving}>Cancel</Button><Button type="submit" variant="contained" disabled={isSaving}>{isSaving ? 'Saving…' : 'Submit'}</Button></DialogActions></Stack></Dialog>
    <ToastContainer position="top-right" autoClose={3000} />
  </DashboardContent>;
}
