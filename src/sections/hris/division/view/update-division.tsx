import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Alert, Button, Card, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { DashboardContent } from 'src/layouts/dashboard';
import { useGetCompanyQuery } from '../../../../../redux/service/companySlice';
import { useGetSingleDivisionQuery, useUpdateDivisionMutation } from '../../../../../redux/service/divisionService';

export default function UpdateDivisionView() {
  const { id } = useParams<{ id: string }>();
  const divisionId = Number(id);
  const validId = Number.isInteger(divisionId) && divisionId > 0;
  const navigate = useNavigate();
  const { data: division, isLoading: isFetching, isError } = useGetSingleDivisionQuery(divisionId, { skip: !validId });
  const { data: companiesData } = useGetCompanyQuery({ page: 1, limit: 100 });
  const [updateDivision, { isLoading: isUpdating }] = useUpdateDivisionMutation();
  const [form, setForm] = useState({ company_id: '', name: '', description: '', status: 'active' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!division) return;
    setForm({ company_id: String(division.company_id), name: division.name ?? '', description: division.description ?? '', status: division.status ?? 'active' });
  }, [division]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!form.company_id) nextErrors.company_id = 'Company is required';
    if (!form.name.trim()) nextErrors.name = 'Name is required';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    try {
      await updateDivision({ id: divisionId, data: { company_id: Number(form.company_id), name: form.name.trim(), description: form.description.trim() || null, status: form.status } }).unwrap();
      toast.success('Division updated successfully');
      navigate('/division');
    } catch (error: any) {
      setErrors(error?.data?.errors ?? {});
      toast.error(error?.data?.message || 'Failed to update division');
    }
  };

  if (!validId) return <DashboardContent><Alert severity="error">Invalid division ID.</Alert></DashboardContent>;
  if (isFetching) return <DashboardContent><Typography>Loading division...</Typography></DashboardContent>;
  if (isError || !division) return <DashboardContent><Alert severity="error">Unable to load this division.</Alert><Button sx={{ mt: 2 }} onClick={() => navigate('/division')}>Back to divisions</Button></DashboardContent>;

  return (
    <DashboardContent>
      <Typography variant="h4" sx={{ mb: 3 }}>Update Division</Typography>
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
            <Button type="submit" variant="contained" disabled={isUpdating}>{isUpdating ? 'Updating...' : 'Update Division'}</Button>
            <Button type="button" onClick={() => navigate('/division')}>Cancel</Button>
          </Stack>
        </Stack>
      </Card>
      <ToastContainer position="top-right" autoClose={3000} />
    </DashboardContent>
  );
}
