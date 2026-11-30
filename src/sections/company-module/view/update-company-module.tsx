import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Alert, Button, Card, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { DashboardContent } from 'src/layouts/dashboard';
import { useGetCompanyQuery } from '../../../../redux/service/companySlice';
import { useGetModulesQuery } from '../../../../redux/service/moduleSlice';
import { useGetSingleCompanyModuleQuery, useUpdateCompanyModuleMutation } from '../../../../redux/service/companyModuleSlice';

export default function UpdateCompanyModuleView() {
  const { id } = useParams<{ id: string }>();
  const assignmentId = Number(id);
  const validId = Number.isInteger(assignmentId) && assignmentId > 0;
  const navigate = useNavigate();
  const { data: assignment, isLoading, isError } = useGetSingleCompanyModuleQuery(assignmentId, { skip: !validId });
  const { data: companyResponse, isLoading: loadingCompanies } = useGetCompanyQuery({ page: 1, limit: 100 });
  const { data: modulesResponse, isLoading: loadingModules } = useGetModulesQuery();
  const [updateAssignment, { isLoading: isSaving }] = useUpdateCompanyModuleMutation();
  const companies = companyResponse?.data ?? [];
  const modules = modulesResponse?.data ?? [];
  const [form, setForm] = useState({ company_id: '', module_id: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!assignment) return;
    setForm({ company_id: String(assignment.company_id), module_id: String(assignment.module_id) });
  }, [assignment]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!form.company_id) nextErrors.company_id = 'Company is required';
    if (!form.module_id) nextErrors.module_id = 'Module is required';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    try {
      await updateAssignment({ id: assignmentId, data: { company_id: Number(form.company_id), module_id: Number(form.module_id) } }).unwrap();
      toast.success('Company module updated successfully');
      navigate('/company-module');
    } catch (error: any) {
      setErrors(error?.data?.errors ?? {});
      toast.error(error?.data?.message || 'Failed to update company module');
    }
  };

  if (!validId) return <DashboardContent><Alert severity="error">Invalid company module ID.</Alert></DashboardContent>;
  if (isLoading || loadingCompanies || loadingModules) return <DashboardContent><Typography>Loading company module...</Typography></DashboardContent>;
  if (isError || !assignment) return <DashboardContent><Alert severity="error">Unable to load this company module assignment.</Alert><Button sx={{ mt: 2 }} onClick={() => navigate('/company-module')}>Back to company modules</Button></DashboardContent>;

  return (
    <DashboardContent>
      <Typography variant="h4" sx={{ mb: 3 }}>Edit Company Module</Typography>
      <Card sx={{ p: 3, maxWidth: 600 }}>
        <Stack component="form" spacing={2} onSubmit={handleSubmit}>
          <TextField select required label="Company" value={form.company_id} error={!!errors.company_id} helperText={errors.company_id} onChange={(e) => setForm({ ...form, company_id: e.target.value })}>{companies.map((company) => <MenuItem key={company.id} value={company.id}>{company.company_name}</MenuItem>)}</TextField>
          <TextField select required label="Module" value={form.module_id} error={!!errors.module_id} helperText={errors.module_id} onChange={(e) => setForm({ ...form, module_id: e.target.value })}>{modules.map((module) => <MenuItem key={module.id} value={module.id}>{module.name} ({module.code})</MenuItem>)}</TextField>
          <Stack direction="row" spacing={1}><Button type="submit" variant="contained" disabled={isSaving}>{isSaving ? 'Saving...' : 'Save Changes'}</Button><Button type="button" onClick={() => navigate('/company-module')}>Cancel</Button></Stack>
        </Stack>
      </Card>
      <ToastContainer position="top-right" autoClose={3000} />
    </DashboardContent>
  );
}
