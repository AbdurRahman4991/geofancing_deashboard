import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Button, Card, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { DashboardContent } from 'src/layouts/dashboard';
import { useGetMenusQuery } from '../../../../redux/service/menuSlice';
import { useGetPermissionsQuery } from '../../../../redux/service/permissionSlice';
import { useCreateMenuPermissionMutation } from '../../../../redux/service/menuPermissionSlice';

export default function CreateMenuPermissionView() {
  const navigate = useNavigate();
  const [createAssignment, { isLoading }] = useCreateMenuPermissionMutation();
  const { data: menusResponse, isLoading: loadingMenus } = useGetMenusQuery({ page: 1, per_page: 100 });
  const { data: permissionsResponse, isLoading: loadingPermissions } = useGetPermissionsQuery();
  const menus = menusResponse?.data.data ?? [];
  const permissions = Array.isArray(permissionsResponse) ? permissionsResponse : [];
  const [form, setForm] = useState({ menu_id: '', permission_id: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const availablePermissions = useMemo(() => permissions as { id: number; name: string }[], [permissions]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!form.menu_id) nextErrors.menu_id = 'Menu is required';
    if (!form.permission_id) nextErrors.permission_id = 'Permission is required';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    try {
      await createAssignment({ menu_id: Number(form.menu_id), permission_id: Number(form.permission_id) }).unwrap();
      toast.success('Permission assigned to menu successfully');
      navigate('/menu-permission');
    } catch (error: any) {
      setErrors(error?.data?.errors ?? {});
      toast.error(error?.data?.message || 'Failed to assign permission to menu');
    }
  };

  return (
    <DashboardContent>
      <Typography variant="h4" sx={{ mb: 3 }}>Assign Permission to Menu</Typography>
      <Card sx={{ p: 3, maxWidth: 600 }}>
        <Stack component="form" spacing={2} onSubmit={handleSubmit}>
          <TextField select required label="Menu" value={form.menu_id} disabled={loadingMenus} error={!!errors.menu_id} helperText={errors.menu_id} onChange={(e) => setForm({ ...form, menu_id: e.target.value })}>
            {menus.map((menu) => <MenuItem key={menu.id} value={menu.id}>{menu.module?.name ? `${menu.module.name} / ` : ''}{menu.parent?.name ? `${menu.parent.name} / ` : ''}{menu.name} ({menu.code})</MenuItem>)}
          </TextField>
          <TextField select required label="Permission" value={form.permission_id} disabled={loadingPermissions} error={!!errors.permission_id} helperText={errors.permission_id} onChange={(e) => setForm({ ...form, permission_id: e.target.value })}>
            {availablePermissions.map((permission) => <MenuItem key={permission.id} value={permission.id}>{permission.name}</MenuItem>)}
          </TextField>
          {!loadingMenus && menus.length === 0 && <Alert severity="warning">Create a menu before assigning permissions.</Alert>}
          {!loadingPermissions && availablePermissions.length === 0 && <Alert severity="warning">No permissions are available.</Alert>}
          <Stack direction="row" spacing={1}>
            <Button type="submit" variant="contained" disabled={isLoading || loadingMenus || loadingPermissions || !menus.length || !availablePermissions.length}>{isLoading ? 'Assigning...' : 'Assign Permission'}</Button>
            <Button type="button" onClick={() => navigate('/menu-permission')}>Cancel</Button>
          </Stack>
        </Stack>
      </Card>
      <ToastContainer position="top-right" autoClose={3000} />
    </DashboardContent>
  );
}
