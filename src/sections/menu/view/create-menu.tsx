import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Button, Card, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { DashboardContent } from 'src/layouts/dashboard';
import { useGetModulesQuery } from '../../../../redux/service/moduleSlice';
import { useGetMenusQuery, useCreateMenuMutation } from '../../../../redux/service/menuSlice';

export default function CreateMenuView() {
  const navigate = useNavigate();
  const [createMenu, { isLoading }] = useCreateMenuMutation();
  const { data: modulesResponse, isLoading: loadingModules } = useGetModulesQuery();
  const modules = modulesResponse?.data ?? [];
  const [form, setForm] = useState({ module_id: '', name: '', code: '', icon: '', route: '', parent_id: '', sort_order: '0', is_active: 'true' });
  const { data: menusResponse } = useGetMenusQuery({ page: 1, per_page: 100 });
  const parentMenus = useMemo(() => (menusResponse?.data.data ?? []).filter((item) => !form.module_id || item.module_id === Number(form.module_id)), [menusResponse, form.module_id]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!form.module_id) nextErrors.module_id = 'Module is required';
    if (!form.name.trim()) nextErrors.name = 'Name is required';
    if (!form.code.trim()) nextErrors.code = 'Code is required';
    if (!Number.isInteger(Number(form.sort_order))) nextErrors.sort_order = 'Enter a whole number';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    try {
      await createMenu({
        module_id: Number(form.module_id), name: form.name.trim(), code: form.code.trim(),
        icon: form.icon.trim() || null, route: form.route.trim() || null,
        parent_id: form.parent_id ? Number(form.parent_id) : null,
        sort_order: Number(form.sort_order), is_active: form.is_active === 'true',
      }).unwrap();
      toast.success('Menu created successfully');
      navigate('/menu');
    } catch (error: any) {
      setErrors(error?.data?.errors ?? {});
      toast.error(error?.data?.message || 'Failed to create menu');
    }
  };

  return (
    <DashboardContent>
      <Typography variant="h4" sx={{ mb: 3 }}>Create Menu</Typography>
      <Card sx={{ p: 3, maxWidth: 650 }}>
        {modules.length === 0 && !loadingModules && <Alert severity="warning" sx={{ mb: 2 }}>Create a module before adding a menu.</Alert>}
        <Stack component="form" spacing={2} onSubmit={handleSubmit}>
          <TextField select required label="Module" value={form.module_id} disabled={loadingModules} error={!!errors.module_id} helperText={errors.module_id} onChange={(e) => setForm({ ...form, module_id: e.target.value, parent_id: '' })}>
            {modules.map((module) => <MenuItem key={module.id} value={module.id}>{module.name} ({module.code})</MenuItem>)}
          </TextField>
          <TextField required label="Name" value={form.name} error={!!errors.name} helperText={errors.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <TextField required label="Code" value={form.code} error={!!errors.code} helperText={errors.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
          <TextField label="Parent menu" select value={form.parent_id} onChange={(e) => setForm({ ...form, parent_id: e.target.value })}>
            <MenuItem value="">None (top-level menu)</MenuItem>
            {parentMenus.map((menu) => <MenuItem key={menu.id} value={menu.id}>{menu.name}</MenuItem>)}
          </TextField>
          <TextField label="Route" value={form.route} onChange={(e) => setForm({ ...form, route: e.target.value })} />
          <TextField label="Icon" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} />
          <TextField label="Sort order" type="number" value={form.sort_order} error={!!errors.sort_order} helperText={errors.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} />
          <TextField select label="Status" value={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.value })}><MenuItem value="true">Active</MenuItem><MenuItem value="false">Inactive</MenuItem></TextField>
          <Stack direction="row" spacing={1}>
            <Button type="submit" variant="contained" disabled={isLoading || loadingModules || modules.length === 0}>{isLoading ? 'Creating...' : 'Create Menu'}</Button>
            <Button type="button" onClick={() => navigate('/menu')}>Cancel</Button>
          </Stack>
        </Stack>
      </Card>
      <ToastContainer position="top-right" autoClose={3000} />
    </DashboardContent>
  );
}
