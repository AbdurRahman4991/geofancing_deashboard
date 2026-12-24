import { useEffect, useState } from 'react';
import { Alert, Button, Card, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useNavigate, useParams } from 'react-router-dom';
import { DashboardContent } from 'src/layouts/dashboard';
import { useGetMealTypeQuery, useUpdateMealTypeMutation } from '../../../../../redux/service/mealTypeService';

export default function UpdateMealType() {
  const { id } = useParams<{ id: string }>();
  const mealTypeId = Number(id);
  const validId = Number.isInteger(mealTypeId) && mealTypeId > 0;
  const navigate = useNavigate();
  const { data: mealType, isLoading, isError } = useGetMealTypeQuery(mealTypeId, { skip: !validId });
  const [update, { isLoading: isSaving }] = useUpdateMealTypeMutation();
  const [form, setForm] = useState({ name: '', description: '', status: 'active' as 'active' | 'inactive' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  useEffect(() => { if (mealType) setForm({ name: mealType.name, description: mealType.description ?? '', status: mealType.status }); }, [mealType]);
  const submit = async (event: React.FormEvent<HTMLFormElement>) => { event.preventDefault(); try { await update({ id: mealTypeId, data: { ...form, description: form.description || null } }).unwrap(); toast.success('Meal type updated'); navigate('/meal-type'); } catch (error: any) { setErrors(error?.data?.errors ?? {}); toast.error(error?.data?.message || 'Failed to update meal type'); } };
  if (!validId) return <DashboardContent><Alert severity="error">Invalid meal type ID.</Alert></DashboardContent>;
  if (isLoading) return <DashboardContent><Typography>Loading meal type…</Typography></DashboardContent>;
  if (isError || !mealType) return <DashboardContent><Alert severity="error">Unable to load this meal type.</Alert><Button sx={{ mt: 2 }} onClick={() => navigate('/meal-type')}>Back to meal types</Button></DashboardContent>;
  return <DashboardContent><Typography variant="h4" sx={{ mb: 3 }}>Edit Meal Type</Typography><Card sx={{ p: 3, maxWidth: 640 }}><Stack component="form" spacing={2} onSubmit={submit}>{Object.entries(errors).map(([field, message]) => <Alert key={field} severity="error">{Array.isArray(message) ? message.join(' ') : message}</Alert>)}<TextField required label="Name" value={form.name} error={!!errors.name} helperText={errors.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /><TextField multiline minRows={3} label="Description" value={form.description} error={!!errors.description} helperText={errors.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /><TextField select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as 'active' | 'inactive' })}><MenuItem value="active">Active</MenuItem><MenuItem value="inactive">Inactive</MenuItem></TextField><Stack direction="row" spacing={1}><Button type="submit" variant="contained" disabled={isSaving}>{isSaving ? 'Saving…' : 'Save Changes'}</Button><Button type="button" onClick={() => navigate('/meal-type')}>Cancel</Button></Stack></Stack></Card><ToastContainer position="top-right" autoClose={3000} /></DashboardContent>;
}
