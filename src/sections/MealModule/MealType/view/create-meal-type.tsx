import { useState } from 'react';
import { Alert, Button, Card, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useNavigate } from 'react-router-dom';
import { DashboardContent } from 'src/layouts/dashboard';
import { useCreateMealTypeMutation } from '../../../../../redux/service/mealTypeService';

export default function CreateMealType() {
  const navigate = useNavigate();
  const [create, { isLoading }] = useCreateMealTypeMutation();
  const [form, setForm] = useState({ name: '', description: '', status: 'active' as 'active' | 'inactive' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const submit = async (event: React.FormEvent<HTMLFormElement>) => { event.preventDefault(); try { await create({ ...form, description: form.description || null }).unwrap(); toast.success('Meal type created'); navigate('/meal-type'); } catch (error: any) { setErrors(error?.data?.errors ?? {}); toast.error(error?.data?.message || 'Failed to create meal type'); } };
  return <DashboardContent><Typography variant="h4" sx={{ mb: 3 }}>Create Meal Type</Typography><Card sx={{ p: 3, maxWidth: 640 }}><Stack component="form" spacing={2} onSubmit={submit}>{errors.name && <Alert severity="error">{Array.isArray(errors.name) ? errors.name.join(' ') : errors.name}</Alert>}<TextField required autoFocus label="Name" value={form.name} error={!!errors.name} helperText={errors.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /><TextField multiline minRows={3} label="Description" value={form.description} error={!!errors.description} helperText={errors.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /><TextField select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as 'active' | 'inactive' })}><MenuItem value="active">Active</MenuItem><MenuItem value="inactive">Inactive</MenuItem></TextField><Stack direction="row" spacing={1}><Button type="submit" variant="contained" disabled={isLoading}>{isLoading ? 'Saving…' : 'Create Meal Type'}</Button><Button type="button" onClick={() => navigate('/meal-type')}>Cancel</Button></Stack></Stack></Card><ToastContainer position="top-right" autoClose={3000} /></DashboardContent>;
}
