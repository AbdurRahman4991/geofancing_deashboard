import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CircularProgress from '@mui/material/CircularProgress';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import type { SelectChangeEvent } from '@mui/material/Select';

import { DashboardContent } from 'src/layouts/dashboard';
import { Scrollbar } from 'src/components/scrollbar';
import { Iconify } from 'src/components/iconify';
import { useRouter } from 'src/routes/hooks';
import { useGetMenusQuery } from '../../../../redux/service/menuSlice';
import { useGetModulesQuery } from '../../../../redux/service/moduleSlice';
import { UserTableToolbar } from '../user-table-toolbar';
import { UserTableRow } from '../user-table-row';

const ROWS_PER_PAGE = 15;

export function MenuView() {
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [moduleId, setModuleId] = useState('');
  const router = useRouter();
  const { data: modulesResponse } = useGetModulesQuery();
  const { currentData, isLoading, isFetching, isError, refetch } = useGetMenusQuery({
    page: page + 1,
    per_page: ROWS_PER_PAGE,
    ...(search.trim() ? { search: search.trim() } : {}),
    ...(moduleId ? { module_id: Number(moduleId) } : {}),
  });
  const menus = currentData?.data.data ?? [];
  const total = currentData?.data.total ?? 0;

  return (
    <DashboardContent>
      <Box sx={{ mb: 5, display: 'flex', alignItems: 'center' }}>
        <Typography variant="h4" sx={{ flexGrow: 1 }}>Menus</Typography>
        <Button onClick={() => router.push('/menu/create-module')} variant="contained" color="inherit" startIcon={<Iconify icon="mingcute:add-line" />}>
          New Menu
        </Button>
      </Box>
      <Card>
        <UserTableToolbar
          numSelected={0}
          filterName={search}
          onFilterName={(event) => { setSearch(event.target.value); setPage(0); }}
          moduleId={moduleId}
          modules={modulesResponse?.data ?? []}
          onFilterModule={(event: SelectChangeEvent) => { setModuleId(event.target.value); setPage(0); }}
        />
        {isError && (
          <Alert severity="error" sx={{ m: 2 }} action={<Button color="inherit" size="small" onClick={() => refetch()}>Retry</Button>}>
            Unable to load menus.
          </Alert>
        )}
        <Scrollbar>
          <TableContainer>
            <Table sx={{ minWidth: 1000 }}>
              <TableHead>
                <TableRow>
                  {['Name', 'Code', 'Module', 'Parent menu', 'Route', 'Sort order', 'Status', 'Created', 'Action'].map((label) => (
                    <TableCell key={label}>{label}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {menus.map((menu) => <UserTableRow key={menu.id} row={menu} />)}
                {(isLoading || isFetching) && menus.length === 0 && (
                  <TableRow><TableCell colSpan={9} align="center" sx={{ py: 4 }}><CircularProgress size={24} /></TableCell></TableRow>
                )}
                {!isLoading && !isFetching && !isError && menus.length === 0 && (
                  <TableRow><TableCell colSpan={9} align="center" sx={{ py: 4 }}>{search || moduleId ? 'No menus match the selected filters.' : 'No menus found.'}</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Scrollbar>
        <TablePagination
          component="div"
          page={page}
          count={total}
          rowsPerPage={currentData?.data.per_page ?? ROWS_PER_PAGE}
          onPageChange={(_, nextPage) => setPage(nextPage)}
          rowsPerPageOptions={[ROWS_PER_PAGE]}
        />
      </Card>
      <ToastContainer position="top-right" autoClose={3000} />
    </DashboardContent>
  );
}

export default MenuView;
