import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Button, Card, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { DashboardContent } from 'src/layouts/dashboard';
import { useGetCompanyQuery } from '../../../../../redux/service/companySlice';
import { useCreateNatureOfEmploymentMutation } from '../../../../../redux/service/natureOfEmploymentService';

export default function CreateNatureOfEmploymentView() {
  const navigate = useNavigate();
  const { data: companiesData, isError: companiesError } = useGetCompanyQuery({ page: 1, limit: 100 });
  const [createNatureOfEmployment, { isLoading }] = useCreateNatureOfEmploymentMutation();
  const [form, setForm] = useState({ company_id: '', name: '', description: '', status: 'active' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!form.company_id) nextErrors.company_id = 'Company is required';
    if (!form.name.trim()) nextErrors.name = 'Name is required';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    try {
      await createNatureOfEmployment({ company_id: Number(form.company_id), name: form.name.trim(), description: form.description.trim() || null, status: form.status }).unwrap();
      toast.success('Nature of Employment created successfully');
      navigate('/nature-of-employment');
    } catch (error: any) {
      setErrors(error?.data?.errors ?? {});
      toast.error(error?.data?.message || 'Failed to create nature of employment');
    }
  };

  return (
    <DashboardContent>
      <Typography variant="h4" sx={{ mb: 3 }}>Create Nature of Employment</Typography>
      <Card sx={{ p: 3, maxWidth: 600 }}>
        <Stack component="form" spacing={2} onSubmit={handleSubmit}>
          {companiesError && <Alert severity="error">Unable to load companies.</Alert>}
          <TextField select required label="Company" value={form.company_id} error={!!errors.company_id} helperText={errors.company_id} onChange={(e) => setForm({ ...form, company_id: e.target.value })}>
            {(companiesData?.data ?? []).map((company) => <MenuItem key={company.id} value={company.id}>{company.company_name}</MenuItem>)}
          </TextField>
          <TextField required label="Name" value={form.name} error={!!errors.name} helperText={errors.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <TextField label="Description" multiline minRows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <TextField select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            <MenuItem value="active">Active</MenuItem><MenuItem value="inactive">Inactive</MenuItem>
          </TextField>
          <Stack direction="row" spacing={1}>
            <Button type="submit" variant="contained" disabled={isLoading}>{isLoading ? 'Creating...' : 'Create Nature of Employment'}</Button>
            <Button type="button" onClick={() => navigate('/nature-of-employment')}>Cancel</Button>
          </Stack>
        </Stack>
      </Card>
      <ToastContainer position="top-right" autoClose={3000} />
    </DashboardContent>
  );
}
