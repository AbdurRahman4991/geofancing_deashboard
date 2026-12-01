import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Alert, Button, Card, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { DashboardContent } from 'src/layouts/dashboard';
import { useGetCompanyQuery } from '../../../../../redux/service/companySlice';
import { useGetSingleNatureOfEmploymentQuery, useUpdateNatureOfEmploymentMutation } from '../../../../../redux/service/natureOfEmploymentService';

export default function UpdateNatureOfEmploymentView() {
  const { id } = useParams<{ id: string }>();
  const natureOfEmploymentId = Number(id);
  const validId = Number.isInteger(natureOfEmploymentId) && natureOfEmploymentId > 0;
  const navigate = useNavigate();
  const { data: natureOfEmployment, isLoading: isFetching, isError } = useGetSingleNatureOfEmploymentQuery(natureOfEmploymentId, { skip: !validId });
  const { data: companiesData } = useGetCompanyQuery({ page: 1, limit: 100 });
  const [updateNatureOfEmployment, { isLoading: isUpdating }] = useUpdateNatureOfEmploymentMutation();
  const [form, setForm] = useState({ company_id: '', name: '', description: '', status: 'active' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!natureOfEmployment) return;
    setForm({ company_id: String(natureOfEmployment.company_id), name: natureOfEmployment.name ?? '', description: natureOfEmployment.description ?? '', status: natureOfEmployment.status ?? 'active' });
  }, [natureOfEmployment]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!form.company_id) nextErrors.company_id = 'Company is required';
    if (!form.name.trim()) nextErrors.name = 'Name is required';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    try {
      await updateNatureOfEmployment({ id: natureOfEmploymentId, data: { company_id: Number(form.company_id), name: form.name.trim(), description: form.description.trim() || null, status: form.status } }).unwrap();
      toast.success('Nature of Employment updated successfully');
      navigate('/nature-of-employment');
    } catch (error: any) {
      setErrors(error?.data?.errors ?? {});
      toast.error(error?.data?.message || 'Failed to update nature of employment');
    }
  };

  if (!validId) return <DashboardContent><Alert severity="error">Invalid nature of employment ID.</Alert></DashboardContent>;
  if (isFetching) return <DashboardContent><Typography>Loading nature of employment...</Typography></DashboardContent>;
  if (isError || !natureOfEmployment) return <DashboardContent><Alert severity="error">Unable to load this nature of employment.</Alert><Button sx={{ mt: 2 }} onClick={() => navigate('/nature-of-employment')}>Back to nature of employment</Button></DashboardContent>;

  return (
    <DashboardContent>
      <Typography variant="h4" sx={{ mb: 3 }}>Update Nature of Employment</Typography>
      <Card sx={{ p: 3, maxWidth: 600 }}>
        <Stack component="form" spacing={2} onSubmit={handleSubmit}>
          <TextField select required label="Company" value={form.company_id} error={!!errors.company_id} helperText={errors.company_id} onChange={(e) => setForm({ ...form, company_id: e.target.value })}>
            {(companiesData?.data ?? []).map((company) => <MenuItem key={company.id} value={company.id}>{company.company_name}</MenuItem>)}
          </TextField>
          <TextField required label="Name" value={form.name} error={!!errors.name} helperText={errors.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <TextField label="Description" multiline minRows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <TextField select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            <MenuItem value="active">Active</MenuItem><MenuItem value="inactive">Inactive</MenuItem>
          </TextField>
          <Stack direction="row" spacing={1}>
            <Button type="submit" variant="contained" disabled={isUpdating}>{isUpdating ? 'Updating...' : 'Update Nature of Employment'}</Button>
            <Button type="button" onClick={() => navigate('/nature-of-employment')}>Cancel</Button>
          </Stack>
        </Stack>
      </Card>
      <ToastContainer position="top-right" autoClose={3000} />
    </DashboardContent>
  );
}
