import { useState } from 'react';
import { Alert, Button, Card, CircularProgress, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, Typography } from '@mui/material';
import { DashboardContent } from 'src/layouts/dashboard';
import { useRouter } from 'src/routes/hooks';
import { Iconify } from 'src/components/iconify';
import { useGetMealPricingsQuery } from '../../../../../redux/service/mealPricingService';
import { MealPricingTableRow } from '../meal-pricing-table-row';

const PAGE_SIZE = 10;

export default function MealPricingView() {
  const router = useRouter();
  const [page, setPage] = useState(0);
  const { data, isLoading, isFetching, isError, refetch } = useGetMealPricingsQuery({ page: page + 1, per_page: PAGE_SIZE });
  const rows = data?.data?.data ?? [];
  const total = data?.data?.total ?? 0;

  return <DashboardContent>
    <div style={{ display: 'flex', alignItems: 'center', marginBottom: 24 }}><Typography variant="h4" sx={{ flexGrow: 1 }}>Meal Pricing</Typography><Button variant="contained" color="inherit" startIcon={<Iconify icon="mingcute:add-line" />} onClick={() => router.push('/create/meal-price')}>Add Meal Pricing</Button></div>
    <Card>
      {isError && <Alert severity="error" sx={{ m: 2 }} action={<Button color="inherit" size="small" onClick={() => refetch()}>Retry</Button>}>Unable to load meal pricing.</Alert>}
      <TableContainer><Table sx={{ minWidth: 650 }}><TableHead><TableRow>{['Year', 'Month', 'VIP price', 'Normal price', 'Actions'].map((label) => <TableCell key={label}>{label}</TableCell>)}</TableRow></TableHead><TableBody>
        {rows.map((row) => <MealPricingTableRow key={row.id} row={row} />)}
        {(isLoading || isFetching) && rows.length === 0 && <TableRow><TableCell colSpan={5} align="center" sx={{ py: 4 }}><CircularProgress size={24} /></TableCell></TableRow>}
        {!isLoading && !isError && rows.length === 0 && <TableRow><TableCell colSpan={5} align="center" sx={{ py: 4 }}>No meal pricing records found.</TableCell></TableRow>}
      </TableBody></Table></TableContainer>
      <TablePagination component="div" page={page} count={total} rowsPerPage={data?.data?.per_page ?? PAGE_SIZE} onPageChange={(_, nextPage) => setPage(nextPage)} rowsPerPageOptions={[PAGE_SIZE]} />
    </Card>
  </DashboardContent>;
}
