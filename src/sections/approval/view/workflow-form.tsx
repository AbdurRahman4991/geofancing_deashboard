import { useEffect, useState } from 'react';
import { Alert, Button, Card, MenuItem, Stack, Switch, FormControlLabel, TextField, Typography } from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { DashboardContent } from 'src/layouts/dashboard';
import { getCurrentCompanyId, isSuperAdmin } from 'src/utils/auth';
import { useRouter } from 'src/routes/hooks';
import { useGetCompanyQuery } from '../../../../redux/service/companySlice';
import { useGetModulesQuery } from '../../../../redux/service/moduleSlice';
import { useGetRolesQuery } from '../../../../redux/service/roleSlice';
import { useGetUsersQuery, type UserRecord } from '../../../../redux/service/userSlice';
import { useCreateApprovalWorkflowMutation, useUpdateApprovalWorkflowMutation, type ApprovalWorkflow, type ApprovalWorkflowInput, type ApprovalWorkflowStep } from '../../../../redux/service/approvalWorkflowService';

const blankStep = (step_order: number): ApprovalWorkflowStep => ({ step_order, name: '', approver_type: 'role', department_id: null, approver_employee_id: null, approver_role: '' });
type Props = { workflow?: ApprovalWorkflow };

export function WorkflowForm({ workflow }: Props) {
  const currentCompanyId = getCurrentCompanyId();
  const superAdmin = isSuperAdmin();
  const router = useRouter();
  const { data: companies, isLoading: loadingCompanies } = useGetCompanyQuery({ page: 1, limit: 100 }, { skip: !superAdmin });
  const { data: modulesResponse, isLoading: loadingModules, isError: modulesError } = useGetModulesQuery();
  const modules = (modulesResponse?.data ?? []).filter((module) => module.is_active);
  const [companyId, setCompanyId] = useState(currentCompanyId ? String(currentCompanyId) : '');
  const [form, setForm] = useState<ApprovalWorkflowInput>({ name: '', module: '', is_active: true, steps: [blankStep(1)] });
  const selectedCompanyId = superAdmin ? (companyId ? Number(companyId) : undefined) : (currentCompanyId || undefined);
  const needsRoles = form.steps.some((step) => step.approver_type === 'role');
  const needsEmployees = form.steps.some((step) => step.approver_type === 'employee');
  const { data: rolesResponse, isLoading: loadingRoles, isError: rolesError } = useGetRolesQuery(
    selectedCompanyId ? { company_id: selectedCompanyId } : undefined,
    { skip: !selectedCompanyId || !needsRoles }
  );
  const roles = rolesResponse?.data ?? [];
  const { data: usersResponse, isLoading: loadingUsers, isError: usersError } = useGetUsersQuery(
    { page: 1, per_page: 100 },
    { skip: !selectedCompanyId || !needsEmployees }
  );
  const users = (usersResponse?.data ?? []).filter(
    (user: UserRecord) => String(user.company_id ?? user.employee?.company_id ?? '') === String(selectedCompanyId)
      && Boolean(user.employee?.id ?? user.employee_id)
  );
  const [createWorkflow, createState] = useCreateApprovalWorkflowMutation();
  const [updateWorkflow, updateState] = useUpdateApprovalWorkflowMutation();
  const saving = createState.isLoading || updateState.isLoading;

  useEffect(() => {
    if (workflow) {
      setCompanyId(String(workflow.company_id));
      const matchingModule = (modulesResponse?.data ?? []).find((module) => String(module.id) === String(workflow.module) || module.code === workflow.module);
      setForm({ name: workflow.name, module: matchingModule?.code ?? workflow.module, is_active: Boolean(workflow.is_active), steps: workflow.steps?.length ? workflow.steps.map((step, index) => ({ ...blankStep(index + 1), ...step, step_order: index + 1 })) : [blankStep(1)] });
    }
  }, [workflow, modulesResponse?.data]);

  const changeStep = (index: number, values: Partial<ApprovalWorkflowStep>) => setForm((current) => ({ ...current, steps: current.steps.map((step, i) => i === index ? { ...step, ...values } : step) }));
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const effectiveCompanyId = superAdmin ? Number(companyId) : currentCompanyId;
    if (!effectiveCompanyId) { toast.error(superAdmin ? 'Select a company.' : 'Your user account has no company assigned.'); return; }
    const steps = form.steps.map((step, index) => ({
      step_order: index + 1,
      name: step.name.trim(),
      approver_type: step.approver_type,
      department_id: step.department_id ? Number(step.department_id) : null,
      approver_employee_id: step.approver_type === 'employee' && step.approver_employee_id ? Number(step.approver_employee_id) : null,
      approver_role: step.approver_type === 'role' ? (step.approver_role?.trim() || null) : null,
    }));
    if (steps.some((step) => !step.name || (step.approver_type === 'role' ? !step.approver_role : !step.approver_employee_id))) {
      toast.error('Complete each step name and its role or employee approver.'); return;
    }
    const data: ApprovalWorkflowInput = { ...form, name: form.name.trim(), module: form.module.trim(), is_active: Boolean(form.is_active), steps };
    try {
      if (workflow) await updateWorkflow({ id: workflow.id, company_id: effectiveCompanyId, data }).unwrap();
      else await createWorkflow({ company_id: effectiveCompanyId, data }).unwrap();
      toast.success(workflow ? 'Approval workflow updated.' : 'Approval workflow created.');
      router.push('/approval-workflows');
    } catch (error: any) {
      const validation = error?.data?.errors;
      toast.error(validation ? Object.values(validation).flat().join(' ') : error?.data?.message || 'Could not save approval workflow.');
    }
  };

  return <DashboardContent>
    <Typography variant="h4" sx={{ mb: 3 }}>{workflow ? 'Edit Approval Workflow' : 'Create Approval Workflow'}</Typography>
    <Card sx={{ p: 3, maxWidth: 900 }}>
      <Stack component="form" spacing={2.5} onSubmit={submit}>
        {superAdmin && <TextField select required label="Company" value={companyId} onChange={(event) => setCompanyId(event.target.value)} disabled={loadingCompanies}>
          <MenuItem value="">Select a company</MenuItem>{(companies?.data ?? []).map((company: any) => <MenuItem key={company.id} value={String(company.id)}>{company.company_name}</MenuItem>)}
        </TextField>}
        <TextField required label="Workflow name" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
        <TextField
          select
          required
          label="Module"
          value={form.module}
          onChange={(event) => setForm((current) => ({ ...current, module: event.target.value }))}
          disabled={loadingModules}
          error={modulesError}
          helperText={modulesError ? 'Unable to load modules.' : loadingModules ? 'Loading modules...' : undefined}
        >
          <MenuItem value="">Select a module</MenuItem>
          {modules.map((module) => <MenuItem key={module.id} value={module.code}>{module.name}</MenuItem>)}
        </TextField>
        <FormControlLabel control={<Switch checked={form.is_active} onChange={(event) => setForm((current) => ({ ...current, is_active: event.target.checked }))} />} label="Active" />
        <Typography variant="h6">Approval steps</Typography>
        {form.steps.map((step, index) => <Card variant="outlined" key={index} sx={{ p: 2 }}>
          <Stack spacing={2}>
            <Stack direction="row" alignItems="center" justifyContent="space-between"><Typography fontWeight={600}>Step {index + 1}</Typography><Button color="error" disabled={form.steps.length === 1} onClick={() => setForm((current) => ({ ...current, steps: current.steps.filter((_, i) => i !== index).map((item, i) => ({ ...item, step_order: i + 1 })) }))}>Remove</Button></Stack>
            <TextField required label="Step name" value={step.name} onChange={(event) => changeStep(index, { name: event.target.value })} />
            <TextField select label="Approver type" value={step.approver_type} onChange={(event) => changeStep(index, { approver_type: event.target.value as ApprovalWorkflowStep['approver_type'], approver_employee_id: null, approver_role: '' })}>
              <MenuItem value="role">Role</MenuItem><MenuItem value="employee">Employee</MenuItem>
            </TextField>
            {step.approver_type === 'role' ? (
              <TextField
                select
                required
                label="Approver role"
                value={step.approver_role ?? ''}
                onChange={(event) => changeStep(index, { approver_role: event.target.value })}
                disabled={!selectedCompanyId || loadingRoles}
                error={rolesError}
                helperText={rolesError ? 'Unable to load roles.' : !selectedCompanyId ? 'Select a company first' : loadingRoles ? 'Loading roles...' : undefined}
              >
                <MenuItem value="">Select a role</MenuItem>
                {roles.map((role: { id: number; name: string }) => <MenuItem key={role.id} value={role.name}>{role.name}</MenuItem>)}
              </TextField>
            ) : (
              <TextField
                select
                required
                label="Approver employee"
                value={step.approver_employee_id ?? ''}
                onChange={(event) => changeStep(index, { approver_employee_id: event.target.value ? Number(event.target.value) : null })}
                disabled={!selectedCompanyId || loadingUsers}
                error={usersError}
                helperText={usersError ? 'Unable to load users.' : !selectedCompanyId ? 'Select a company first' : loadingUsers ? 'Loading users...' : undefined}
              >
                <MenuItem value="">Select an employee</MenuItem>
                {users.map((user: UserRecord) => {
                  const employeeId = user.employee?.id ?? user.employee_id;
                  if (!employeeId) return null;
                  const employeeName = user.employee?.name ?? user.name ?? user.email;
                  const employeeCode = user.employee?.employee_id;
                  return <MenuItem key={user.id} value={employeeId}>{employeeName}{employeeCode ? ` (${employeeCode})` : ''}</MenuItem>;
                })}
              </TextField>
            )}
            <TextField type="number" label="Department ID (optional)" value={step.department_id ?? ''} onChange={(event) => changeStep(index, { department_id: event.target.value ? Number(event.target.value) : null })} />
          </Stack>
        </Card>)}
        <Button variant="outlined" onClick={() => setForm((current) => ({ ...current, steps: [...current.steps, blankStep(current.steps.length + 1)] }))}>Add approval step</Button>
        {!form.steps.length && <Alert severity="error">A workflow needs at least one approval step.</Alert>}
        <Stack direction="row" justifyContent="flex-end" spacing={1}><Button onClick={() => router.push('/approval-workflows')}>Cancel</Button><Button type="submit" variant="contained" disabled={saving}>{saving ? 'Saving…' : workflow ? 'Save changes' : 'Create workflow'}</Button></Stack>
      </Stack>
    </Card><ToastContainer position="top-right" autoClose={3000} />
  </DashboardContent>;
}
