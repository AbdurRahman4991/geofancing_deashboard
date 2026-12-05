import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Button, Card, Checkbox, ListItemText, MenuItem, Stack, TextField, Typography } from '@mui/material';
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
  const [form, setForm] = useState({ company_id: '', module_ids: [] as string[] });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!form.company_id) nextErrors.company_id = 'Company is required';
    if (!form.module_ids.length) nextErrors.module_ids = 'Select at least one module';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    try {
      await Promise.all(form.module_ids.map((moduleId) =>
        createAssignment({ company_id: Number(form.company_id), module_id: Number(moduleId) }).unwrap()
      ));
      toast.success('Modules assigned to company successfully');
      navigate('/company-module');
    } catch (error: any) {
      const message = error?.data?.message || 'One or more modules could not be assigned';
      setErrors(error?.data?.errors ?? {});
      toast.error(message);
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
          <TextField select required label="Modules" value={form.module_ids} disabled={loadingModules} error={!!errors.module_ids} helperText={errors.module_ids || 'Select one or more modules'} SelectProps={{ multiple: true, renderValue: (selected) => modules.filter((module) => (selected as string[]).includes(String(module.id))).map((module) => module.name).join(', ') }} onChange={(e) => setForm({ ...form, module_ids: typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value })}>
            {modules.map((module) => <MenuItem key={module.id} value={String(module.id)}><Checkbox checked={form.module_ids.includes(String(module.id))} /><ListItemText primary={`${module.name} (${module.code})`} /></MenuItem>)}
          </TextField>
          <Stack direction="row" spacing={1}>
            <Button type="submit" variant="contained" disabled={isLoading || loadingCompanies || loadingModules || !companies.length || !modules.length}>{isLoading ? 'Assigning...' : 'Assign Modules'}</Button>
            <Button type="button" onClick={() => navigate('/company-module')}>Cancel</Button>
          </Stack>
        </Stack>
      </Card>
      <ToastContainer position="top-right" autoClose={3000} />
    </DashboardContent>
  );
}
