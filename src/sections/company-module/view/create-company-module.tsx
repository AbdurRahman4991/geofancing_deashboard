import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Button, Card, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { DashboardContent } from 'src/layouts/dashboard';
import { useGetCompanyQuery } from '../../../../redux/service/companySlice';
import { useGetModulesQuery } from '../../../../redux/service/moduleSlice';
import { useCreateCompanyModuleMutation } from '../../../../redux/service/companyModuleSlice';

export default function CreateCompanyModuleView() {
  const navigate = useNavigate();
  const [createAssignment, { isLoading }] = useCreateCompanyModuleMutation();
  const { data: companyResponse, isLoading: loadingCompanies } = useGetCompanyQuery({ page: 1, limit: 100 });
  const { data: modulesResponse, isLoading: loadingModules } = useGetModulesQuery();
  const companies = companyResponse?.data ?? [];
  const modules = modulesResponse?.data ?? [];
  const [form, setForm] = useState({ company_id: '', module_id: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!form.company_id) nextErrors.company_id = 'Company is required';
    if (!form.module_id) nextErrors.module_id = 'Module is required';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    try {
      await createAssignment({ company_id: Number(form.company_id), module_id: Number(form.module_id) }).unwrap();
      toast.success('Module assigned to company successfully');
      navigate('/company-module');
    } catch (error: any) {
      setErrors(error?.data?.errors ?? {});
      toast.error(error?.data?.message || 'Failed to assign module');
    }
  };

  return (
    <DashboardContent>
      <Typography variant="h4" sx={{ mb: 3 }}>Assign Module to Company</Typography>
      <Card sx={{ p: 3, maxWidth: 600 }}>
        {(!loadingCompanies && !companies.length) && <Alert severity="warning" sx={{ mb: 2 }}>Create a company before assigning modules.</Alert>}
        {(!loadingModules && !modules.length) && <Alert severity="warning" sx={{ mb: 2 }}>Create a module before assigning it to a company.</Alert>}
        <Stack component="form" spacing={2} onSubmit={handleSubmit}>
          <TextField select required label="Company" value={form.company_id} disabled={loadingCompanies} error={!!errors.company_id} helperText={errors.company_id} onChange={(e) => setForm({ ...form, company_id: e.target.value })}>
            {companies.map((company) => <MenuItem key={company.id} value={company.id}>{company.company_name}</MenuItem>)}
          </TextField>
          <TextField select required label="Module" value={form.module_id} disabled={loadingModules} error={!!errors.module_id} helperText={errors.module_id} onChange={(e) => setForm({ ...form, module_id: e.target.value })}>
            {modules.map((module) => <MenuItem key={module.id} value={module.id}>{module.name} ({module.code})</MenuItem>)}
          </TextField>
          <Stack direction="row" spacing={1}>
            <Button type="submit" variant="contained" disabled={isLoading || loadingCompanies || loadingModules || !companies.length || !modules.length}>{isLoading ? 'Assigning...' : 'Assign Module'}</Button>
            <Button type="button" onClick={() => navigate('/company-module')}>Cancel</Button>
          </Stack>
        </Stack>
      </Card>
      <ToastContainer position="top-right" autoClose={3000} />
    </DashboardContent>
  );
}
