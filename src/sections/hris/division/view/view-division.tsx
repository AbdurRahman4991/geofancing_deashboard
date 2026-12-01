import { useMemo, useState } from 'react';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Button from '@mui/material/Button';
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
import { useRouter } from 'src/routes/hooks';
import { useGetDivisionsQuery } from '../../../../../redux/service/divisionService';
import { UserTableToolbar } from '../user-table-toolbar';
import { UserTableHead } from '../user-table-head';
import { UserTableRow } from '../user-table-row';

export function DivisionView() {
  const [page, setPage] = useState(0);
  const [filterName, setFilterName] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const rowsPerPage = 10;
  const router = useRouter();
  const { data, isLoading, isError, refetch } = useGetDivisionsQuery({ page: page + 1 });
  const divisions = useMemo(() => {
    const search = filterName.trim().toLowerCase();
    return (data?.data.data ?? []).filter((division) =>
      [division.name, division.company?.company_name ?? '', division.description ?? '', division.status].some((value) =>
        value.toLowerCase().includes(search)
      )
    );
  }, [data, filterName]);
  const pageDivisions = divisions;

  return (
    <DashboardContent>
      <Box sx={{ mb: 5, display: 'flex', alignItems: 'center' }}>
        <Typography variant="h4" sx={{ flexGrow: 1 }}>Divisions</Typography>
        <Button onClick={() => router.push('/division/create-division')} variant="contained" color="inherit" startIcon={<Iconify icon="mingcute:add-line" />}>
          New Division
        </Button>
      </Box>
      <Card>
        <UserTableToolbar
          numSelected={selected.length}
          filterName={filterName}
          onFilterName={(event) => {
            setFilterName(event.target.value);
            setPage(0);
          }}
        />
        {isError && <Alert severity="error" sx={{ m: 2 }} action={<Button color="inherit" size="small" onClick={() => refetch()}>Retry</Button>}>Unable to load divisions.</Alert>}
        <TableContainer>
          <Table sx={{ minWidth: 700 }}>
            <UserTableHead
              order="asc" orderBy="name" rowCount={pageDivisions.length} numSelected={selected.length}
              onSort={() => undefined}
              onSelectAllRows={(checked) => setSelected(checked ? pageDivisions.map((item) => String(item.id)) : [])}
              headLabel={[
                { id: 'name', label: 'Name' }, { id: 'company', label: 'Company' },
                { id: 'description', label: 'Description' }, { id: 'status', label: 'Status' },
                { id: 'created_at', label: 'Created' },
                { id: 'actions', label: 'Action', align: 'right' },
              ]}
            />
            <TableBody>
              {pageDivisions.map((division) => (
                <UserTableRow key={division.id} row={division} selected={selected.includes(String(division.id))}
                  onSelectRow={() => setSelected((current) => current.includes(String(division.id)) ? current.filter((id) => id !== String(division.id)) : [...current, String(division.id)])} />
              ))}
              {isLoading && <TableRowPlaceholder />}
              {!isLoading && !isError && pageDivisions.length === 0 && (
                <TableRowPlaceholder message={filterName ? 'No divisions match your search.' : 'No divisions found.'} />
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          page={page}
          count={data?.data.total ?? divisions.length}
          rowsPerPage={rowsPerPage}
          onPageChange={(_, nextPage) => setPage(nextPage)}
          rowsPerPageOptions={[rowsPerPage]}
        />
      </Card>
      <ToastContainer position="top-right" autoClose={3000} />
    </DashboardContent>
  );
}

function TableRowPlaceholder({ message }: { message?: string }) {
  return (
    <TableRow>
      <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
        {message ?? <CircularProgress size={24} />}
      </TableCell>
    </TableRow>
  );
}

export default DivisionView;
