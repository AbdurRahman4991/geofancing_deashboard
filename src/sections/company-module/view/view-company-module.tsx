import { useState } from 'react';
import { Alert, Box, Button, Card, CircularProgress, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, Typography } from '@mui/material';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { DashboardContent } from 'src/layouts/dashboard';
import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { useRouter } from 'src/routes/hooks';
import { useGetCompanyModulesQuery } from '../../../../redux/service/companyModuleSlice';
import { UserTableToolbar } from '../user-table-toolbar';
import { UserTableRow } from '../user-table-row';

const ROWS_PER_PAGE = 15;

export function CompanyModuleView() {
  const [page, setPage] = useState(0);
  const [filterName, setFilterName] = useState('');
  const router = useRouter();
  const { data, isLoading, isFetching, isError, refetch } = useGetCompanyModulesQuery({ page: page + 1, per_page: ROWS_PER_PAGE, ...(filterName.trim() ? { search: filterName.trim() } : {}) });
  const assignments = data?.data.data ?? [];
  const total = data?.data.total ?? 0;

  return (
    <DashboardContent>
      <Box sx={{ mb: 5, display: 'flex', alignItems: 'center' }}>
        <Typography variant="h4" sx={{ flexGrow: 1 }}>Company Modules</Typography>
        <Button onClick={() => router.push('/company-module/create-company-module')} variant="contained" color="inherit" startIcon={<Iconify icon="mingcute:add-line" />}>Assign Module</Button>
      </Box>
      <Card>
        <UserTableToolbar numSelected={0} filterName={filterName} onFilterName={(event) => { setFilterName(event.target.value); setPage(0); }} />
        {isError && <Alert severity="error" sx={{ m: 2 }} action={<Button color="inherit" size="small" onClick={() => refetch()}>Retry</Button>}>Unable to load company module assignments.</Alert>}
        <Scrollbar>
          <TableContainer>
            <Table sx={{ minWidth: 800 }}>
              <TableHead><TableRow>{['Company', 'Module', 'Module code', 'Assigned', 'Action'].map((label) => <TableCell key={label}>{label}</TableCell>)}</TableRow></TableHead>
              <TableBody>
                {assignments.map((assignment) => <UserTableRow key={assignment.id} row={assignment} />)}
                {(isLoading || isFetching) && assignments.length === 0 && <TableRow><TableCell colSpan={5} align="center" sx={{ py: 4 }}><CircularProgress size={24} /></TableCell></TableRow>}
                {!isLoading && !isError && assignments.length === 0 && <TableRow><TableCell colSpan={5} align="center" sx={{ py: 4 }}>{filterName ? 'No assignments match your search.' : 'No company module assignments found.'}</TableCell></TableRow>}
              </TableBody>
            </Table>
          </TableContainer>
        </Scrollbar>
        <TablePagination component="div" page={page} count={total} rowsPerPage={data?.data.per_page ?? ROWS_PER_PAGE} onPageChange={(_, nextPage) => setPage(nextPage)} rowsPerPageOptions={[ROWS_PER_PAGE]} />
      </Card>
      <ToastContainer position="top-right" autoClose={3000} />
    </DashboardContent>
  );
}

export default CompanyModuleView;
