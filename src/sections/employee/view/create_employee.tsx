import { useState } from 'react';
import { 
  Box, Card, Stack, TextField, Button, Typography, Autocomplete
} from '@mui/material';

import { DashboardContent } from 'src/layouts/dashboard';
import { useCreateEmployeeMutation, useSyncEmployeeMutation } from '../../../../redux/service/employeeSlice';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useGetCompanyQuery } from '../../../../redux/service/companySlice';
import { useGetDepartmentsQuery } from '../../../../redux/service/departmentsSlice';
import { useGetDesignationsQuery } from '../../../../redux/service/designationSlice';
import { useGetSectionsQuery } from '../../../../redux/service/sectionService';
import { useGetDivisionsQuery } from '../../../../redux/service/divisionService';
import { useGetBusinessUnitsQuery } from '../../../../redux/service/businessUnitService';
import { useGetNatureOfEmploymentsQuery } from '../../../../redux/service/natureOfEmploymentService';


export default function EmployeeCreateView() {

  const [createEmployee, { isLoading }] = useCreateEmployeeMutation();
  const [syncEmployee, { isLoading: isImporting }] = useSyncEmployeeMutation();
  const { data: companyResponse = { data: [] }, isLoading: companiesLoading } = useGetCompanyQuery({ page: 1, limit: 100 });
  const companies = companyResponse.data ?? [];
  const [isImportMode, setIsImportMode] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);

  const [form, setForm] = useState({
    search: '',
    name: '',
    employee_id: '',
    phone: '',
    company_id: '',
    nature_of_employment_id: '',
    department_id: '',
    unit_id: '',
    date_of_joining: '',
    division_id: '',
    designation_id: '',
    reporting_person_id: '',
    email: '',
    dob: '',
    section_id: '',
    status: 'active',
  });

  const [errors, setErrors] = useState<any>({});
  const { data: departmentResponse, isLoading: departmentsLoading } = useGetDepartmentsQuery(
    { page: 1, per_page: 100, company_id: form.company_id ? Number(form.company_id) : undefined },
    { skip: !form.company_id }
  );
  const departments = departmentResponse?.data.data ?? [];
  const { data: designationResponse, isLoading: designationsLoading } = useGetDesignationsQuery(
    { page: 1, per_page: 100, company_id: form.company_id ? Number(form.company_id) : undefined, status: 'active' },
    { skip: !form.company_id }
  );
  const designations = designationResponse?.data.data ?? [];
  const { data: sectionsResponse, isLoading: sectionsLoading } = useGetSectionsQuery({ page: 1, per_page: 100 });
  const sections = (sectionsResponse?.data.data ?? []).filter((section) => section.company_id === Number(form.company_id));
  const { data: divisionsResponse, isLoading: divisionsLoading } = useGetDivisionsQuery({ page: 1, per_page: 100 });
  const divisions = (divisionsResponse?.data.data ?? []).filter((division) => division.company_id === Number(form.company_id));
  const { data: businessUnitsResponse, isLoading: businessUnitsLoading } = useGetBusinessUnitsQuery({ page: 1, per_page: 100 });
  const businessUnits = (businessUnitsResponse?.data.data ?? []).filter((unit) => unit.company_id === Number(form.company_id));
  const { data: employmentResponse, isLoading: employmentLoading } = useGetNatureOfEmploymentsQuery({ page: 1, per_page: 100 });
  const naturesOfEmployment = (employmentResponse?.data.data ?? []).filter((nature) => nature.company_id === Number(form.company_id));

  // -------------------------
  // HANDLE INPUT CHANGE
  // -------------------------
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  // -------------------------
  // VALIDATION
  // -------------------------
  const validate = () => {
    const newErrors: any = {};

    if (!form.name.trim()) newErrors.name = 'Name is required';
    if (!form.employee_id.trim()) newErrors.employee_id = 'Employee ID is required';
    if (!form.phone.trim()) newErrors.phone = 'Phone number is required';
    if (!form.nature_of_employment_id)
      newErrors.nature_of_employment_id = 'Nature of employment is required';
    if (!form.date_of_joining)
      newErrors.date_of_joining = 'Joining date is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // -------------------------
  // SUBMIT FORM
  // -------------------------
  const handleSubmit = async () => {
    if (!validate()) return;

    const formData = new FormData();

    Object.entries(form).filter(([key]) => key !== 'search').forEach(([key, value]) => {
      formData.append(key, value);
    });

    try {
      await createEmployee(formData).unwrap();
      toast.success('Employee created successfully!');

      setForm({
        search: '',
        name: '',
        employee_id: '',
        phone: '',
        company_id: '',
        nature_of_employment_id: '',
        department_id: '',
        unit_id: '',
        date_of_joining: '',
        division_id: '',
        designation_id: '',
        reporting_person_id: '',
        email: '',
        dob: '',
        section_id: '',
        status: 'active',
      });
      setErrors({});
    } catch (err: any) {
      if (err?.data) {
        setErrors(err.data); // backend validation errors
      } else {
        toast.error('Failed to create employee');
      }
    }
  };

  const handleImport = async () => {
    if (!importFile) {
      toast.error('Please select a file');
      return;
    }

    try {
      const response = await syncEmployee(importFile).unwrap();
      toast.success(response.message || 'Employees imported successfully!');
      setImportFile(null);
    } catch (error: any) {
      toast.error(error?.data?.message || 'Employee import failed');
    }
  };

  return (
    <DashboardContent>
      <Typography variant="h4" sx={{ mb: 3 }}>
        Create New Employee
      </Typography>

      <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
        <Button variant={isImportMode ? 'outlined' : 'contained'} onClick={() => setIsImportMode(false)}>
          Manual Entry
        </Button>
        <Button variant={isImportMode ? 'contained' : 'outlined'} onClick={() => setIsImportMode(true)}>
          Import
        </Button>
      </Stack>

      <Card sx={{ p: 3, maxWidth: 700 }}>
        <Stack spacing={2}>
          {isImportMode ? (
            <>
              <Typography variant="h6">Import Employees</Typography>
              <Button component="label" variant="outlined">
                Choose file
                <input hidden type="file" onChange={(event) => setImportFile(event.target.files?.[0] ?? null)} />
              </Button>
              <Typography variant="body2" color="text.secondary">
                {importFile?.name ?? 'No file selected'}
              </Typography>
              <Button
                variant="contained"
                size="large"
                fullWidth
                onClick={handleImport}
                disabled={!importFile || isImporting}
              >
                {isImporting ? 'Importing...' : 'Submit Import'}
              </Button>
            </>
          ) : (
            <>
          <TextField
            name="name"
            label="Employee Name"
            value={form.name}
            onChange={handleChange}
            error={!!errors.name}
            helperText={errors.name}
          />

          <TextField
            name="employee_id"
            label="Employee ID"
            value={form.employee_id}
            onChange={handleChange}
            error={!!errors.employee_id}
            helperText={errors.employee_id}
          />

          <TextField
            name="phone"
            label="Phone"
            value={form.phone}
            onChange={handleChange}
            error={!!errors.phone}
            helperText={errors.phone}
          />

          <Autocomplete
            options={companies}
            value={companies.find((company) => String(company.id) === form.company_id) ?? null}
            loading={companiesLoading}
            onChange={(_, company) => {
              setForm((previous) => ({ ...previous, company_id: company ? String(company.id) : '', department_id: '', designation_id: '', section_id: '', division_id: '', unit_id: '', nature_of_employment_id: '' }));
              setErrors((previous: any) => ({ ...previous, company_id: '', department_id: '', designation_id: '', section_id: '', division_id: '', unit_id: '', nature_of_employment_id: '' }));
            }}
            getOptionLabel={(company) => company.company_name}
            isOptionEqualToValue={(option, value) => option.id === value.id}
            renderInput={(params) => (
              <TextField {...params} name="company_id" label="Company" error={!!errors.company_id} helperText={errors.company_id} />
            )}
          />

          <Autocomplete
            options={naturesOfEmployment}
            value={naturesOfEmployment.find((nature) => String(nature.id) === form.nature_of_employment_id) ?? null}
            loading={employmentLoading}
            disabled={!form.company_id}
            onChange={(_, nature) => {
              setForm((previous) => ({ ...previous, nature_of_employment_id: nature ? String(nature.id) : '' }));
              setErrors((previous: any) => ({ ...previous, nature_of_employment_id: '' }));
            }}
            getOptionLabel={(nature) => nature.name}
            isOptionEqualToValue={(option, value) => option.id === value.id}
            renderInput={(params) => (
              <TextField {...params} name="nature_of_employment_id" label="Nature of Employment" error={!!errors.nature_of_employment_id}
                helperText={errors.nature_of_employment_id || (!form.company_id ? 'Select a company first' : undefined)} />
            )}
          />

                    <Autocomplete
            options={departments}
            value={departments.find((department) => String(department.id) === form.department_id) ?? null}
            loading={departmentsLoading}
            disabled={!form.company_id}
            onChange={(_, department) => {
              setForm((previous) => ({ ...previous, department_id: department ? String(department.id) : '' }));
              setErrors((previous: any) => ({ ...previous, department_id: '' }));
            }}
            getOptionLabel={(department) => department.name}
            isOptionEqualToValue={(option, value) => option.id === value.id}
            renderInput={(params) => (
              <TextField {...params} name="department_id" label="Department" error={!!errors.department_id} helperText={errors.department_id} />
            )}
          />
          <Autocomplete
            options={businessUnits}
            value={businessUnits.find((unit) => String(unit.id) === form.unit_id) ?? null}
            loading={businessUnitsLoading}
            disabled={!form.company_id}
            onChange={(_, unit) => setForm((previous) => ({ ...previous, unit_id: unit ? String(unit.id) : '' }))}
            getOptionLabel={(unit) => unit.name}
            isOptionEqualToValue={(option, value) => option.id === value.id}
            renderInput={(params) => <TextField {...params} name="unit_id" label="Business Unit" helperText={!form.company_id ? 'Select a company first' : undefined} />}
          />

          <TextField
            name="date_of_joining"
            label="Date of Joining"
            type="date"
            InputLabelProps={{ shrink: true }}
            value={form.date_of_joining}
            onChange={handleChange}
            error={!!errors.date_of_joining}
            helperText={errors.date_of_joining}
          />

          <Autocomplete
            options={divisions}
            value={divisions.find((division) => String(division.id) === form.division_id) ?? null}
            loading={divisionsLoading}
            disabled={!form.company_id}
            onChange={(_, division) => setForm((previous) => ({ ...previous, division_id: division ? String(division.id) : '' }))}
            getOptionLabel={(division) => division.name}
            isOptionEqualToValue={(option, value) => option.id === value.id}
            renderInput={(params) => <TextField {...params} name="division_id" label="Division" helperText={!form.company_id ? 'Select a company first' : undefined} />}
          />
          <Autocomplete
            options={designations}
            value={designations.find((designation) => String(designation.id) === form.designation_id) ?? null}
            loading={designationsLoading}
            disabled={!form.company_id}
            onChange={(_, designation) => {
              setForm((previous) => ({ ...previous, designation_id: designation ? String(designation.id) : '' }));
              setErrors((previous: any) => ({ ...previous, designation_id: '' }));
            }}
            getOptionLabel={(designation) => designation.name}
            isOptionEqualToValue={(option, value) => option.id === value.id}
            renderInput={(params) => (
              <TextField {...params} name="designation_id" label="Designation" error={!!errors.designation_id}
                helperText={errors.designation_id || (!form.company_id ? 'Select a company first' : undefined)} />
            )}
          />
          <TextField name="reporting_person" label="Reporting Person" value={form.reporting_person_id} onChange={handleChange} />
          <TextField name="email" label="Email" value={form.email} onChange={handleChange} />
          <TextField name="dob" label="Date of Birth" type="date" InputLabelProps={{ shrink: true }} value={form.dob} onChange={handleChange} />
          <Autocomplete
            options={sections}
            value={sections.find((section) => String(section.id) === form.section_id) ?? null}
            loading={sectionsLoading}
            disabled={!form.company_id}
            onChange={(_, section) => setForm((previous) => ({ ...previous, section_id: section ? String(section.id) : '' }))}
            getOptionLabel={(section) => section.name}
            isOptionEqualToValue={(option, value) => option.id === value.id}
            renderInput={(params) => <TextField {...params} name="section_id" label="Section" helperText={!form.company_id ? 'Select a company first' : undefined} />}
          />

          <Button 
            variant="contained"
            size="large"
            fullWidth
            color="inherit"
            onClick={handleSubmit}
            disabled={isLoading}
          >
            {isLoading ? 'Creating...' : 'Create Employee'}
          </Button>
            </>
          )}

        </Stack>
      </Card>

      <ToastContainer position="top-right" autoClose={3000} />
    </DashboardContent>
  );
}


