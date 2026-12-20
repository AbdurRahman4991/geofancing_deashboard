import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { toast } from 'react-toastify';
import { DashboardContent } from 'src/layouts/dashboard';
import { Iconify } from 'src/components/iconify';
import { getCurrentCompanyId } from 'src/utils/auth';
import { useCreateWarehouseMutation, useDeleteWarehouseMutation, useGetWarehousesQuery, useUpdateWarehouseMutation, type Warehouse } from '../../../../../redux/service/warehouseService';

const emptyForm = { warehouse_name: '', address: '', phone: '', status: 'active' as 'active' | 'inactive' };

export default function WarehouseView() {
  const companyId = getCurrentCompanyId();
  const [page, setPage] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Warehouse | null>(null);
  const [form, setForm] = useState(emptyForm);
  const { data, isLoading, isError, refetch } = useGetWarehousesQuery({ company_id: companyId, page: page + 1, per_page: 10 }, { skip: !companyId });
  const [createWarehouse, { isLoading: creating }] = useCreateWarehouseMutation();
  const [updateWarehouse, { isLoading: updating }] = useUpdateWarehouseMutation();
  const [deleteWarehouse] = useDeleteWarehouseMutation();
  const rows = data?.data.data ?? [];

  const openCreate = () => { setEditing(null); setForm(emptyForm); setDialogOpen(true); };
  const openEdit = (row: Warehouse) => { setEditing(row); setForm({ warehouse_name: row.warehouse_name, address: row.address ?? '', phone: row.phone ?? '', status: row.status === 'inactive' ? 'inactive' : 'active' }); setDialogOpen(true); };
  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      const dataInput = { company_id: companyId, warehouse_name: form.warehouse_name.trim(), address: form.address.trim() || null, phone: form.phone.trim() || null, status: form.status };
      if (editing) await updateWarehouse({ id: editing.id, data: dataInput }).unwrap();
      else await createWarehouse(dataInput).unwrap();
      toast.success(editing ? 'Warehouse updated' : 'Warehouse created');
      setDialogOpen(false);
    } catch (error: any) { toast.error(error?.data?.message || 'Could not save warehouse'); }
  };
  const remove = async (row: Warehouse) => {
    if (!window.confirm(`Delete warehouse “${row.warehouse_name}”?`)) return;
    try { await deleteWarehouse({ id: row.id, company_id: companyId }).unwrap(); toast.success('Warehouse deleted'); }
    catch (error: any) { toast.error(error?.data?.message || 'Could not delete warehouse'); }
  };

  return <DashboardContent>
    <Box sx={{ mb: 4, display: 'flex', alignItems: 'center' }}><Typography variant="h4" sx={{ flexGrow: 1 }}>Warehouses</Typography><Button variant="contained" startIcon={<Iconify icon="mingcute:add-line" />} onClick={openCreate} disabled={!companyId}>New Warehouse</Button></Box>
    {!companyId && <Typography color="warning.main" sx={{ mb: 2 }}>Select a company to manage warehouses.</Typography>}
    {isError && <Typography color="error" sx={{ mb: 2 }}>Could not load warehouses. <Button onClick={() => refetch()}>Retry</Button></Typography>}
    <Card><Box sx={{ overflowX: 'auto' }}><Table sx={{ minWidth: 760 }}><TableHead><TableRow>{['Warehouse', 'Address', 'Phone', 'Status', 'Actions'].map((label) => <TableCell key={label}>{label}</TableCell>)}</TableRow></TableHead><TableBody>
      {rows.map((row) => <TableRow key={row.id}><TableCell>{row.warehouse_name}</TableCell><TableCell>{row.address || '—'}</TableCell><TableCell>{row.phone || '—'}</TableCell><TableCell><Chip size="small" label={row.status} color={row.status === 'active' ? 'success' : 'default'} /></TableCell><TableCell><IconButton aria-label="Edit warehouse" onClick={() => openEdit(row)}><Iconify icon="solar:pen-bold" /></IconButton><IconButton aria-label="Delete warehouse" color="error" onClick={() => remove(row)}><Iconify icon="solar:trash-bin-trash-bold" /></IconButton></TableCell></TableRow>)}
      {!rows.length && !isLoading && <TableRow><TableCell colSpan={5} align="center">No warehouses found.</TableCell></TableRow>}
    </TableBody></Table></Box><TablePagination component="div" page={page} count={data?.data.total ?? 0} rowsPerPage={10} rowsPerPageOptions={[10]} onPageChange={(_, next) => setPage(next)} /></Card>
    <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="sm"><Box component="form" onSubmit={save}><DialogTitle>{editing ? 'Edit warehouse' : 'Create warehouse'}</DialogTitle><DialogContent sx={{ display: 'grid', gap: 2, pt: '8px !important' }}>
      <TextField label="Warehouse name" required autoFocus value={form.warehouse_name} onChange={(e) => setForm({ ...form, warehouse_name: e.target.value })} />
      <TextField label="Address" multiline minRows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
      <TextField label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
      <TextField select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as 'active' | 'inactive' })}><MenuItem value="active">Active</MenuItem><MenuItem value="inactive">Inactive</MenuItem></TextField>
    </DialogContent><DialogActions><Button onClick={() => setDialogOpen(false)}>Cancel</Button><Button type="submit" variant="contained" disabled={creating || updating || !form.warehouse_name.trim()}>{creating || updating ? 'Saving…' : 'Save'}</Button></DialogActions></Box></Dialog>
  </DashboardContent>;
}
