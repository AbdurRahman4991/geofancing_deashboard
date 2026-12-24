import { useState } from 'react';
import { Alert, Button, Card, CircularProgress, MenuItem, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TextField, Typography } from '@mui/material';
import { DashboardContent } from 'src/layouts/dashboard';
import { useRouter } from 'src/routes/hooks';
import { Iconify } from 'src/components/iconify';
import { useGetMealTypesQuery } from '../../../../../redux/service/mealTypeService';
import { MealTypeTableRow } from '../meal-type-table-row';

const PAGE_SIZE = 10;

export default function MealTypeView() {
  const router = useRouter();
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const { data, isLoading, isFetching, isError, refetch } = useGetMealTypesQuery({ page: page + 1, per_page: PAGE_SIZE, ...(search.trim() ? { search: search.trim() } : {}), ...(status ? { status: status as 'active' | 'inactive' } : {}) });
  const rows = data?.data?.data ?? [];
  const total = data?.data?.total ?? 0;

  return <DashboardContent>
    <div style={{ display: 'flex', alignItems: 'center', marginBottom: 24 }}><Typography variant="h4" sx={{ flexGrow: 1 }}>Meal Types</Typography><Button variant="contained" color="inherit" startIcon={<Iconify icon="mingcute:add-line" />} onClick={() => router.push('/create/meal-type')}>Add Meal Type</Button></div>
    <Card>
      <div style={{ display: 'flex', gap: 16, padding: 16 }}><TextField size="small" label="Search meal types" value={search} onChange={(event) => { setSearch(event.target.value); setPage(0); }} /><TextField select size="small" label="Status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(0); }} sx={{ minWidth: 140 }}><MenuItem value="">All</MenuItem><MenuItem value="active">Active</MenuItem><MenuItem value="inactive">Inactive</MenuItem></TextField></div>
      {isError && <Alert severity="error" sx={{ m: 2 }} action={<Button color="inherit" size="small" onClick={() => refetch()}>Retry</Button>}>Unable to load meal types.</Alert>}
      <TableContainer><Table sx={{ minWidth: 650 }}><TableHead><TableRow>{['Name', 'Description', 'Status', 'Actions'].map((label) => <TableCell key={label}>{label}</TableCell>)}</TableRow></TableHead><TableBody>
        {rows.map((row) => <MealTypeTableRow key={row.id} row={row} />)}
        {(isLoading || isFetching) && rows.length === 0 && <TableRow><TableCell colSpan={4} align="center" sx={{ py: 4 }}><CircularProgress size={24} /></TableCell></TableRow>}
        {!isLoading && !isError && rows.length === 0 && <TableRow><TableCell colSpan={4} align="center" sx={{ py: 4 }}>No meal types found.</TableCell></TableRow>}
      </TableBody></Table></TableContainer>
      <TablePagination component="div" page={page} count={total} rowsPerPage={data?.data?.per_page ?? PAGE_SIZE} onPageChange={(_, nextPage) => setPage(nextPage)} rowsPerPageOptions={[PAGE_SIZE]} />
    </Card>
  </DashboardContent>;
}
