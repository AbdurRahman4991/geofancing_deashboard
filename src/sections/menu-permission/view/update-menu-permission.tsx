import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Alert, Button, Card, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { DashboardContent } from 'src/layouts/dashboard';
import { useGetMenusQuery } from '../../../../redux/service/menuSlice';
import { useGetPermissionsQuery } from '../../../../redux/service/permissionSlice';
import { useGetSingleMenuPermissionQuery, useUpdateMenuPermissionMutation } from '../../../../redux/service/menuPermissionSlice';

export default function UpdateMenuPermissionView() {
  const { id } = useParams<{ id: string }>();
  const assignmentId = Number(id);
  const validId = Number.isInteger(assignmentId) && assignmentId > 0;
  const navigate = useNavigate();
  const { data: assignment, isLoading, isError } = useGetSingleMenuPermissionQuery(assignmentId, { skip: !validId });
  const { data: menusResponse, isLoading: loadingMenus } = useGetMenusQuery({ page: 1, per_page: 100 });
  const { data: permissionsResponse, isLoading: loadingPermissions } = useGetPermissionsQuery();
  const menus = menusResponse?.data.data ?? [];
  const permissions = Array.isArray(permissionsResponse) ? permissionsResponse as { id: number; name: string }[] : [];
  const [updateAssignment, { isLoading: isSaving }] = useUpdateMenuPermissionMutation();
  const [form, setForm] = useState({ menu_id: '', permission_id: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!assignment) return;
    setForm({ menu_id: String(assignment.menu_id), permission_id: String(assignment.permission_id) });
  }, [assignment]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!form.menu_id) nextErrors.menu_id = 'Menu is required';
    if (!form.permission_id) nextErrors.permission_id = 'Permission is required';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    try {
      await updateAssignment({ id: assignmentId, data: { menu_id: Number(form.menu_id), permission_id: Number(form.permission_id) } }).unwrap();
      toast.success('Menu permission updated successfully');
      navigate('/menu-permission');
    } catch (error: any) {
      setErrors(error?.data?.errors ?? {});
      toast.error(error?.data?.message || 'Failed to update menu permission');
    }
  };

  if (!validId) return <DashboardContent><Alert severity="error">Invalid menu permission ID.</Alert></DashboardContent>;
  if (isLoading || loadingMenus || loadingPermissions) return <DashboardContent><Typography>Loading menu permission...</Typography></DashboardContent>;
  if (isError || !assignment) return <DashboardContent><Alert severity="error">Unable to load this menu permission.</Alert><Button sx={{ mt: 2 }} onClick={() => navigate('/menu-permission')}>Back to menu permissions</Button></DashboardContent>;

  return (
    <DashboardContent>
      <Typography variant="h4" sx={{ mb: 3 }}>Edit Menu Permission</Typography>
      <Card sx={{ p: 3, maxWidth: 600 }}>
        <Stack component="form" spacing={2} onSubmit={handleSubmit}>
          <TextField select required label="Menu" value={form.menu_id} error={!!errors.menu_id} helperText={errors.menu_id} onChange={(e) => setForm({ ...form, menu_id: e.target.value })}>{menus.map((menu) => <MenuItem key={menu.id} value={menu.id}>{menu.module?.name ? `${menu.module.name} / ` : ''}{menu.parent?.name ? `${menu.parent.name} / ` : ''}{menu.name} ({menu.code})</MenuItem>)}</TextField>
          <TextField select required label="Permission" value={form.permission_id} error={!!errors.permission_id} helperText={errors.permission_id} onChange={(e) => setForm({ ...form, permission_id: e.target.value })}>{permissions.map((permission) => <MenuItem key={permission.id} value={permission.id}>{permission.name}</MenuItem>)}</TextField>
          <Stack direction="row" spacing={1}><Button type="submit" variant="contained" disabled={isSaving}>{isSaving ? 'Saving...' : 'Save Changes'}</Button><Button type="button" onClick={() => navigate('/menu-permission')}>Cancel</Button></Stack>
        </Stack>
      </Card>
      <ToastContainer position="top-right" autoClose={3000} />
    </DashboardContent>
  );
}
