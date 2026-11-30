import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CircularProgress from '@mui/material/CircularProgress';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { DashboardContent } from 'src/layouts/dashboard';
import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { useRouter } from 'src/routes/hooks';
import { useGetDesignationsQuery } from '../../../../redux/service/designationSlice';
import { TableNoData } from '../table-no-data';
import { UserTableRow } from '../user-table-row';
import { UserTableHead } from '../user-table-head';
import { UserTableToolbar } from '../user-table-toolbar';

export function DesignaitionView() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [filterName, setFilterName] = useState('');
  const { data, isLoading, isFetching, isError, refetch } = useGetDesignationsQuery({
    page,
    per_page: rowsPerPage,
    ...(filterName.trim() ? { search: filterName.trim() } : {}),
  });
  const designations = data?.data.data ?? [];
  const pagination = data?.data;

  return (
    <DashboardContent>
      <Box sx={{ mb: 5, display: 'flex', alignItems: 'center' }}>
        <Typography variant="h4" sx={{ flexGrow: 1 }}>Designations</Typography>
        <Button onClick={() => router.push('/designation/create-designation')} variant="contained" color="inherit" startIcon={<Iconify icon="mingcute:add-line" />}>New Designation</Button>
      </Box>
      <Card>
        <UserTableToolbar numSelected={0} filterName={filterName} onFilterName={(event) => { setFilterName(event.target.value); setPage(1); }} />
        {isError && <Alert severity="error" sx={{ m: 2 }} action={<Button color="inherit" size="small" onClick={() => refetch()}>Retry</Button>}>Unable to load designations.</Alert>}
        <Scrollbar>
          <TableContainer sx={{ overflow: 'unset' }}>
            <Table sx={{ minWidth: 750 }}>
              <UserTableHead order="asc" orderBy="name" rowCount={0} numSelected={0} onSort={() => {}} onSelectAllRows={() => {}}
                headLabel={[{ id: 'name', label: 'Designation' }, { id: 'company', label: 'Company' }, { id: 'description', label: 'Description' }, { id: 'status', label: 'Status' }, { id: 'action', label: 'Action', align: 'right' }]} />
              <TableBody>
                {designations.map((designation) => <UserTableRow key={designation.id} row={designation} selected={false} onSelectRow={() => {}} />)}
                {(isLoading || isFetching) && designations.length === 0 && <TableRow><TableCell colSpan={6} align="center" sx={{ py: 4 }}><CircularProgress size={24} /></TableCell></TableRow>}
                {!isLoading && !isError && designations.length === 0 && <TableNoData searchQuery={filterName} />}
              </TableBody>
            </Table>
          </TableContainer>
        </Scrollbar>
        <TablePagination component="div" page={(pagination?.current_page ?? page) - 1} count={pagination?.total ?? 0} rowsPerPage={pagination?.per_page ?? rowsPerPage}
          onPageChange={(_, nextPage) => setPage(nextPage + 1)} onRowsPerPageChange={(event) => { setRowsPerPage(Number(event.target.value)); setPage(1); }} rowsPerPageOptions={[5, 10, 25]} />
      </Card>
      <ToastContainer position="top-right" autoClose={3000} />
    </DashboardContent>
  );
}

export default DesignaitionView;
