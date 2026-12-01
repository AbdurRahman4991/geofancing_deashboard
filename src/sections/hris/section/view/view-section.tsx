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
import { useGetSectionsQuery } from '../../../../../redux/service/sectionService';
import { UserTableToolbar } from '../user-table-toolbar';
import { UserTableHead } from '../user-table-head';
import { UserTableRow } from '../user-table-row';

export function SectionView() {
  const [page, setPage] = useState(0);
  const [filterName, setFilterName] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const rowsPerPage = 10;
  const router = useRouter();
  const { data, isLoading, isError, refetch } = useGetSectionsQuery({ page: page + 1 });
  const sections = useMemo(() => {
    const search = filterName.trim().toLowerCase();
    return (data?.data.data ?? []).filter((section) =>
      [section.name, section.company?.company_name ?? '', section.description ?? '', section.status].some((value) =>
        value.toLowerCase().includes(search)
      )
    );
  }, [data, filterName]);
  const pageSections = sections;

  return (
    <DashboardContent>
      <Box sx={{ mb: 5, display: 'flex', alignItems: 'center' }}>
        <Typography variant="h4" sx={{ flexGrow: 1 }}>Sections</Typography>
        <Button onClick={() => router.push('/section/create-section')} variant="contained" color="inherit" startIcon={<Iconify icon="mingcute:add-line" />}>
          New Section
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
        {isError && <Alert severity="error" sx={{ m: 2 }} action={<Button color="inherit" size="small" onClick={() => refetch()}>Retry</Button>}>Unable to load sections.</Alert>}
        <TableContainer>
          <Table sx={{ minWidth: 700 }}>
            <UserTableHead
              order="asc" orderBy="name" rowCount={pageSections.length} numSelected={selected.length}
              onSort={() => undefined}
              onSelectAllRows={(checked) => setSelected(checked ? pageSections.map((item) => String(item.id)) : [])}
              headLabel={[
                { id: 'name', label: 'Name' }, { id: 'company', label: 'Company' },
                { id: 'description', label: 'Description' }, { id: 'status', label: 'Status' },
                { id: 'created_at', label: 'Created' },
                { id: 'actions', label: 'Action', align: 'right' },
              ]}
            />
            <TableBody>
              {pageSections.map((section) => (
                <UserTableRow key={section.id} row={section} selected={selected.includes(String(section.id))}
                  onSelectRow={() => setSelected((current) => current.includes(String(section.id)) ? current.filter((id) => id !== String(section.id)) : [...current, String(section.id)])} />
              ))}
              {isLoading && <TableRowPlaceholder />}
              {!isLoading && !isError && pageSections.length === 0 && (
                <TableRowPlaceholder message={filterName ? 'No sections match your search.' : 'No sections found.'} />
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          page={page}
          count={data?.data.total ?? sections.length}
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

export default SectionView;
