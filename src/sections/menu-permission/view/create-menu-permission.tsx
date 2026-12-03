import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Autocomplete, Button, Card, Chip, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { DashboardContent } from 'src/layouts/dashboard';
import { useGetMenusQuery } from '../../../../redux/service/menuSlice';
import { useGetPermissionsQuery } from '../../../../redux/service/permissionSlice';
import { useCreateMenuPermissionMutation, useGetMenuPermissionsQuery } from '../../../../redux/service/menuPermissionSlice';
import { useGetModulesQuery } from '../../../../redux/service/moduleSlice';

export default function CreateMenuPermissionView() {
  const navigate = useNavigate();
  const [createAssignment, { isLoading }] = useCreateMenuPermissionMutation();
  const [moduleId, setModuleId] = useState('');
  const { data: modulesResponse, isLoading: loadingModules } = useGetModulesQuery();
  const { currentData: menusResponse, isFetching: loadingMenus } = useGetMenusQuery(
    { page: 1, per_page: 100, module_id: Number(moduleId) },
    { skip: !moduleId }
  );
  const { data: permissionsResponse, isLoading: loadingPermissions } = useGetPermissionsQuery();
  const [form, setForm] = useState({ menu_id: '', permission_ids: [] as string[] });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const menus = menusResponse?.data.data ?? [];
  const selectedMenu = menus.find((menu) => String(menu.id) === form.menu_id) ?? null;
  const { currentData: assignmentsResponse } = useGetMenuPermissionsQuery(
    { page: 1, per_page: 1000 },
    { skip: !form.menu_id }
  );
  const assignmentPayload = assignmentsResponse?.data;
  const assignments = Array.isArray(assignmentPayload) ? assignmentPayload : assignmentPayload?.data ?? [];
  const assignedPermissionIds = assignments
    .filter((assignment) => String(assignment.menu_id) === form.menu_id)
    .map((assignment) => String(assignment.permission_id));
  const permissions = Array.isArray(permissionsResponse) ? permissionsResponse : [];

  const availablePermissions = useMemo(() => permissions as { id: number; name: string }[], [permissions]);
  const selectablePermissions = availablePermissions.filter((permission) => !assignedPermissionIds.includes(String(permission.id)));
  const selectedPermissions = availablePermissions.filter((permission) => form.permission_ids.includes(String(permission.id)));

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!moduleId) nextErrors.module_id = 'Module is required';
    if (!form.menu_id) nextErrors.menu_id = 'Menu is required';
    if (!form.permission_ids.length) nextErrors.permission_id = 'Select at least one permission';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    try {
      await Promise.all(form.permission_ids.map((permissionId) =>
        createAssignment({ menu_id: Number(form.menu_id), permission_id: Number(permissionId) }).unwrap()
      ));
      toast.success('Permissions assigned to menu successfully');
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
          <TextField select required label="Module" value={moduleId} disabled={loadingModules} error={!!errors.module_id} helperText={errors.module_id} onChange={(e) => { setModuleId(e.target.value); setForm({ menu_id: '', permission_ids: [] }); setErrors({}); }}>
            <MenuItem value="">Select a module</MenuItem>
            {(modulesResponse?.data ?? []).map((module) => <MenuItem key={module.id} value={String(module.id)}>{module.name}</MenuItem>)}
          </TextField>
          <Autocomplete
            options={menus}
            value={selectedMenu}
            loading={loadingMenus}
            disabled={!moduleId || loadingMenus}
            onChange={(_, menu) => { setForm({ menu_id: menu ? String(menu.id) : '', permission_ids: [] }); setErrors((current) => ({ ...current, menu_id: '', permission_id: '' })); }}
            getOptionLabel={(menu) => `${menu.parent?.name ? `${menu.parent.name} / ` : ''}${menu.name} (${menu.code})`}
            isOptionEqualToValue={(option, value) => option.id === value.id}
            noOptionsText={moduleId ? 'No menus found for this module' : 'Select a module first'}
            renderInput={(params) => <TextField {...params} required label="Menu" placeholder={moduleId ? 'Search menus...' : 'Select a module first'} error={!!errors.menu_id} helperText={errors.menu_id} />}
          />
          {selectedMenu && assignedPermissionIds.length > 0 && <Stack spacing={1}><Typography variant="subtitle2">Permissions already assigned to this menu</Typography><Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">{availablePermissions.filter((permission) => assignedPermissionIds.includes(String(permission.id))).map((permission) => <Chip key={permission.id} label={permission.name} size="small" />)}</Stack></Stack>}
          <Autocomplete
            multiple
            disableCloseOnSelect
            options={selectablePermissions}
            value={selectedPermissions}
            disabled={!selectedMenu || loadingPermissions}
            onChange={(_, values) => { setForm((current) => ({ ...current, permission_ids: values.map((permission) => String(permission.id)) })); setErrors((current) => ({ ...current, permission_id: '' })); }}
            getOptionLabel={(permission) => permission.name}
            isOptionEqualToValue={(option, value) => option.id === value.id}
            noOptionsText={selectedMenu ? 'No unassigned permissions available' : 'Select a menu first'}
            renderInput={(params) => <TextField {...params} label="Permissions" placeholder={selectedMenu ? 'Search and select permissions...' : 'Select a menu first'} error={!!errors.permission_id} helperText={errors.permission_id} />}
          />
          {moduleId && !loadingMenus && menus.length === 0 && <Alert severity="warning">No menus are available for the selected module.</Alert>}
          {selectedMenu && !loadingPermissions && selectablePermissions.length === 0 && <Alert severity="info">All available permissions are already assigned to this menu.</Alert>}
          {!loadingPermissions && availablePermissions.length === 0 && <Alert severity="warning">No permissions are available.</Alert>}
          <Stack direction="row" spacing={1}>
            <Button type="submit" variant="contained" disabled={isLoading || loadingMenus || loadingPermissions || !moduleId || !selectedMenu || !form.permission_ids.length}>{isLoading ? 'Assigning...' : 'Assign Permissions'}</Button>
            <Button type="button" onClick={() => navigate('/menu-permission')}>Cancel</Button>
          </Stack>
        </Stack>
      </Card>
      <ToastContainer position="top-right" autoClose={3000} />
    </DashboardContent>
  );
}
