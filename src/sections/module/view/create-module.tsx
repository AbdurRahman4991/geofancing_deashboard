import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { DashboardContent } from 'src/layouts/dashboard';
import { useCreateModuleMutation } from '../../../../redux/service/moduleSlice';

export default function CreateModuleView() {
  const navigate = useNavigate();
  const [createModule, { isLoading }] = useCreateModuleMutation();
  const [form, setForm] = useState({ name: '', code: '', description: '', icon: '', sort_order: '0', is_active: 'true' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!form.name.trim()) nextErrors.name = 'Name is required';
    if (!form.code.trim()) nextErrors.code = 'Code is required';
    if (!Number.isInteger(Number(form.sort_order))) nextErrors.sort_order = 'Enter a whole number';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    try {
      await createModule({
        name: form.name.trim(), code: form.code.trim(),
        description: form.description.trim() || null, icon: form.icon.trim() || null,
        sort_order: Number(form.sort_order), is_active: form.is_active === 'true',
      }).unwrap();
      toast.success('Module created successfully');
      navigate('/module');
    } catch (error: any) {
      setErrors(error?.data?.errors ?? {});
      toast.error(error?.data?.message || 'Failed to create module');
    }
  };

  return (
    <DashboardContent>
      <Typography variant="h4" sx={{ mb: 3 }}>Create Module</Typography>
      <Card sx={{ p: 3, maxWidth: 600 }}>
        <Stack component="form" spacing={2} onSubmit={handleSubmit}>
          <TextField required label="Name" value={form.name} error={!!errors.name} helperText={errors.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <TextField required label="Code" value={form.code} error={!!errors.code} helperText={errors.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
          <TextField label="Description" multiline minRows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <TextField label="Icon" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} />
          <TextField label="Sort order" type="number" value={form.sort_order} error={!!errors.sort_order} helperText={errors.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} />
          <TextField select label="Status" value={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.value })}>
            <MenuItem value="true">Active</MenuItem><MenuItem value="false">Inactive</MenuItem>
          </TextField>
          <Stack direction="row" spacing={1}>
            <Button type="submit" variant="contained" disabled={isLoading}>{isLoading ? 'Creating...' : 'Create Module'}</Button>
            <Button type="button" onClick={() => navigate('/module')}>Cancel</Button>
          </Stack>
        </Stack>
      </Card>
      <ToastContainer position="top-right" autoClose={3000} />
    </DashboardContent>
  );
}
