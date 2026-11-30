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
import { useGetModulesQuery } from '../../../../redux/service/moduleSlice';
import { UserTableToolbar } from '../user-table-toolbar';
import { UserTableHead } from '../user-table-head';
import { UserTableRow } from '../user-table-row';

export function NatureOfEmploymentView() {
  const [page, setPage] = useState(0);
  const [filterName, setFilterName] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const rowsPerPage = 10;
  const router = useRouter();
  const { data, isLoading, isError, refetch } = useGetModulesQuery();
  const modules = useMemo(() => {
    const search = filterName.trim().toLowerCase();
    return (data?.data ?? []).filter((module) =>
      [module.name, module.code, module.description ?? ''].some((value) =>
        value.toLowerCase().includes(search)
      )
    );
  }, [data, filterName]);
  const pageModules = modules.slice(page * rowsPerPage, (page + 1) * rowsPerPage);

  return (
    <DashboardContent>
      <Box sx={{ mb: 5, display: 'flex', alignItems: 'center' }}>
        <Typography variant="h4" sx={{ flexGrow: 1 }}>Modules</Typography>
        <Button onClick={() => router.push('/module/create-module')} variant="contained" color="inherit" startIcon={<Iconify icon="mingcute:add-line" />}>
          New Module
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
        {isError && <Alert severity="error" sx={{ m: 2 }} action={<Button color="inherit" size="small" onClick={() => refetch()}>Retry</Button>}>Unable to load modules.</Alert>}
        <TableContainer>
          <Table sx={{ minWidth: 700 }}>
            <UserTableHead
              order="asc" orderBy="name" rowCount={pageModules.length} numSelected={selected.length}
              onSort={() => undefined}
              onSelectAllRows={(checked) => setSelected(checked ? pageModules.map((item) => String(item.id)) : [])}
              headLabel={[
                { id: 'name', label: 'Name' }, { id: 'code', label: 'Code' },
                { id: 'description', label: 'Description' }, { id: 'sort_order', label: 'Sort order' },
                { id: 'status', label: 'Status' }, { id: 'created_at', label: 'Created' },
                { id: 'actions', label: 'Action', align: 'right' },
              ]}
            />
            <TableBody>
              {pageModules.map((module) => (
                <UserTableRow key={module.id} row={module} selected={selected.includes(String(module.id))}
                  onSelectRow={() => setSelected((current) => current.includes(String(module.id)) ? current.filter((id) => id !== String(module.id)) : [...current, String(module.id)])} />
              ))}
              {isLoading && <TableRowPlaceholder />}
              {!isLoading && !isError && pageModules.length === 0 && (
                <TableRowPlaceholder message={filterName ? 'No modules match your search.' : 'No modules found.'} />
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          page={page}
          count={modules.length}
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
      <TableCell colSpan={9} align="center" sx={{ py: 4 }}>
        {message ?? <CircularProgress size={24} />}
      </TableCell>
    </TableRow>
  );
}

export default NatureOfEmploymentView;
