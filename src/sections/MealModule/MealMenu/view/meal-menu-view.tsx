import { useState } from 'react';
import { Alert, Button, Card, CircularProgress, MenuItem, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TextField, Typography } from '@mui/material';
import { DashboardContent } from 'src/layouts/dashboard';
import { useRouter } from 'src/routes/hooks';
import { Iconify } from 'src/components/iconify';
import { useGetMealTypesQuery } from '../../../../../redux/service/mealTypeService';
import { useGetMealMenusQuery } from '../../../../../redux/service/mealMenuService';
import { MealMenuTableRow } from '../meal-menu-table-row';

const PAGE_SIZE = 10;

export default function MealMenuView() {
  const router = useRouter();
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [mealTypeId, setMealTypeId] = useState('');
  const [menuDate, setMenuDate] = useState('');
  const [status, setStatus] = useState('');
  const { data: typesResponse } = useGetMealTypesQuery({ page: 1, per_page: 100, status: 'active' });
  const { data, isLoading, isFetching, isError, refetch } = useGetMealMenusQuery({ page: page + 1, per_page: PAGE_SIZE, ...(search.trim() ? { search: search.trim() } : {}), ...(mealTypeId ? { meal_type_id: Number(mealTypeId) } : {}), ...(menuDate ? { menu_date: menuDate } : {}), ...(status ? { status: status as 'active' | 'inactive' } : {}) });
  const rows = data?.data?.data ?? [];
  const total = data?.data?.total ?? 0;
  const resetPage = () => setPage(0);

  return <DashboardContent>
    <div style={{ display: 'flex', alignItems: 'center', marginBottom: 24 }}><Typography variant="h4" sx={{ flexGrow: 1 }}>Meal Menus</Typography><Button variant="contained" color="inherit" startIcon={<Iconify icon="mingcute:add-line" />} onClick={() => router.push('/create/meal-menu')}>Add Meal Menu</Button></div>
    <Card>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, padding: 16 }}><TextField size="small" label="Search description" value={search} onChange={(event) => { setSearch(event.target.value); resetPage(); }} /><TextField select size="small" label="Meal type" value={mealTypeId} onChange={(event) => { setMealTypeId(event.target.value); resetPage(); }} sx={{ minWidth: 160 }}><MenuItem value="">All meal types</MenuItem>{(typesResponse?.data?.data ?? []).map((type) => <MenuItem key={type.id} value={String(type.id)}>{type.name}</MenuItem>)}</TextField><TextField size="small" type="date" label="Menu date" value={menuDate} onChange={(event) => { setMenuDate(event.target.value); resetPage(); }} InputLabelProps={{ shrink: true }} /><TextField select size="small" label="Status" value={status} onChange={(event) => { setStatus(event.target.value); resetPage(); }} sx={{ minWidth: 140 }}><MenuItem value="">All statuses</MenuItem><MenuItem value="active">Active</MenuItem><MenuItem value="inactive">Inactive</MenuItem></TextField></div>
      {isError && <Alert severity="error" sx={{ m: 2 }} action={<Button color="inherit" size="small" onClick={() => refetch()}>Retry</Button>}>Unable to load meal menus.</Alert>}
      <TableContainer><Table sx={{ minWidth: 850 }}><TableHead><TableRow>{['Date', 'Meal type', 'Description', 'Price', 'Status', 'Actions'].map((label) => <TableCell key={label}>{label}</TableCell>)}</TableRow></TableHead><TableBody>{rows.map((row) => <MealMenuTableRow key={row.id} row={row} />)}{(isLoading || isFetching) && rows.length === 0 && <TableRow><TableCell colSpan={6} align="center" sx={{ py: 4 }}><CircularProgress size={24} /></TableCell></TableRow>}{!isLoading && !isError && rows.length === 0 && <TableRow><TableCell colSpan={6} align="center" sx={{ py: 4 }}>No meal menus found.</TableCell></TableRow>}</TableBody></Table></TableContainer>
      <TablePagination component="div" page={page} count={total} rowsPerPage={data?.data?.per_page ?? PAGE_SIZE} onPageChange={(_, nextPage) => setPage(nextPage)} rowsPerPageOptions={[PAGE_SIZE]} />
    </Card>
  </DashboardContent>;
}
