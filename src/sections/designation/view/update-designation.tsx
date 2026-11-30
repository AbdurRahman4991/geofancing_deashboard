import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Alert, Button, Card, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { DashboardContent } from 'src/layouts/dashboard';
import { useGetCompanyQuery } from '../../../../redux/service/companySlice';
import { useGetSingleDesignationQuery, useUpdateDesignationMutation } from '../../../../redux/service/designationSlice';

export default function UpdateDesignationView() {
  const { id } = useParams<{ id: string }>();
  const designationId = Number(id);
  const validId = Number.isInteger(designationId) && designationId > 0;
  const navigate = useNavigate();
  const { data: designation, isLoading, isError } = useGetSingleDesignationQuery(designationId, { skip: !validId });
  const { data: companyResponse, isLoading: loadingCompanies } = useGetCompanyQuery({ page: 1, limit: 100 });
  const companies = companyResponse?.data ?? [];
  const [updateDesignation, { isLoading: isSaving }] = useUpdateDesignationMutation();
  const [form, setForm] = useState({ company_id: '', name: '', description: '', status: 'active' as 'active' | 'inactive' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!designation) return;
    setForm({ company_id: String(designation.company_id), name: designation.name ?? '', description: designation.description ?? '', status: designation.status?.toLowerCase() === 'inactive' ? 'inactive' : 'active' });
  }, [designation]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!form.company_id) nextErrors.company_id = 'Company is required';
    if (!form.name.trim()) nextErrors.name = 'Designation name is required';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    try {
      await updateDesignation({ id: designationId, data: { company_id: Number(form.company_id), name: form.name.trim(), description: form.description.trim() || null, status: form.status } }).unwrap();
      toast.success('Designation updated successfully');
      navigate('/designation');
    } catch (error: any) {
      setErrors(error?.data?.errors ?? {});
      toast.error(error?.data?.message || 'Failed to update designation');
    }
  };

  if (!validId) return <DashboardContent><Alert severity="error">Invalid designation ID.</Alert></DashboardContent>;
  if (isLoading || loadingCompanies) return <DashboardContent><Typography>Loading designation...</Typography></DashboardContent>;
  if (isError || !designation) return <DashboardContent><Alert severity="error">Unable to load this designation.</Alert><Button sx={{ mt: 2 }} onClick={() => navigate('/designation')}>Back to designations</Button></DashboardContent>;

  return (
    <DashboardContent>
      <Typography variant="h4" sx={{ mb: 3 }}>Update Designation</Typography>
      <Card sx={{ p: 3, maxWidth: 600 }}>
        <Stack component="form" spacing={2} onSubmit={handleSubmit}>
          <TextField select required label="Company" value={form.company_id} error={!!errors.company_id} helperText={errors.company_id} onChange={(e) => setForm({ ...form, company_id: e.target.value })}>{companies.map((company) => <MenuItem key={company.id} value={company.id}>{company.company_name}</MenuItem>)}</TextField>
          <TextField required label="Designation name" value={form.name} error={!!errors.name} helperText={errors.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <TextField label="Description" multiline minRows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <TextField select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as 'active' | 'inactive' })}><MenuItem value="active">Active</MenuItem><MenuItem value="inactive">Inactive</MenuItem></TextField>
          <Stack direction="row" spacing={1}><Button type="submit" variant="contained" disabled={isSaving}>{isSaving ? 'Updating...' : 'Update Designation'}</Button><Button type="button" onClick={() => navigate('/designation')}>Cancel</Button></Stack>
        </Stack>
      </Card>
      <ToastContainer position="top-right" autoClose={3000} />
    </DashboardContent>
  );
}
