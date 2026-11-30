import { useMemo, useState } from 'react';
import { Alert, Box, Button, Card, CircularProgress, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, Typography } from '@mui/material';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { DashboardContent } from 'src/layouts/dashboard';
import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { useRouter } from 'src/routes/hooks';
import { useGetMenuPermissionsQuery } from '../../../../redux/service/menuPermissionSlice';
import { UserTableToolbar } from '../user-table-toolbar';
import { UserTableRow } from '../user-table-row';

const ROWS_PER_PAGE = 10;

export function MenuPermission() {
  const [page, setPage] = useState(0);
  const [filterName, setFilterName] = useState('');
  const router = useRouter();
  const { data, isLoading, isFetching, isError, refetch } = useGetMenuPermissionsQuery({ page: page + 1, per_page: ROWS_PER_PAGE });
  const payload = data?.data;
  const rows = Array.isArray(payload) ? payload : payload?.data ?? [];
  const total = Array.isArray(payload) ? payload.length : payload?.total ?? rows.length;
  const filteredRows = useMemo(() => rows.filter((item) =>
    [item.menu?.name ?? '', item.menu?.code ?? '', item.permission?.name ?? '']
      .some((value) => value.toLowerCase().includes(filterName.trim().toLowerCase()))
  ), [rows, filterName]);

  return (
    <DashboardContent>
      <Box sx={{ mb: 5, display: 'flex', alignItems: 'center' }}>
        <Typography variant="h4" sx={{ flexGrow: 1 }}>Menu Permissions</Typography>
        <Button onClick={() => router.push('/menu-permission/create-menu-permission')} variant="contained" color="inherit" startIcon={<Iconify icon="mingcute:add-line" />}>Assign Permission</Button>
      </Box>
      <Card>
        <UserTableToolbar numSelected={0} filterName={filterName} onFilterName={(event) => { setFilterName(event.target.value); setPage(0); }} />
        {isError && <Alert severity="error" sx={{ m: 2 }} action={<Button color="inherit" size="small" onClick={() => refetch()}>Retry</Button>}>Unable to load menu permissions.</Alert>}
        <Scrollbar>
          <TableContainer>
            <Table sx={{ minWidth: 700 }}>
              <TableHead><TableRow>{['Menu', 'Module', 'Permission', 'Guard', 'Assigned', 'Action'].map((label) => <TableCell key={label}>{label}</TableCell>)}</TableRow></TableHead>
              <TableBody>
                {filteredRows.map((assignment) => <UserTableRow key={assignment.id} row={assignment} />)}
                {(isLoading || isFetching) && rows.length === 0 && <TableRow><TableCell colSpan={6} align="center" sx={{ py: 4 }}><CircularProgress size={24} /></TableCell></TableRow>}
                {!isLoading && !isError && filteredRows.length === 0 && <TableRow><TableCell colSpan={6} align="center" sx={{ py: 4 }}>{filterName ? 'No assignments match your search.' : 'No menu permissions found.'}</TableCell></TableRow>}
              </TableBody>
            </Table>
          </TableContainer>
        </Scrollbar>
        <TablePagination component="div" page={page} count={total} rowsPerPage={Array.isArray(payload) ? ROWS_PER_PAGE : payload?.per_page ?? ROWS_PER_PAGE} onPageChange={(_, nextPage) => setPage(nextPage)} rowsPerPageOptions={[ROWS_PER_PAGE]} />
      </Card>
      <ToastContainer position="top-right" autoClose={3000} />
    </DashboardContent>
  );
}

export default MenuPermission;
