import { useState } from 'react';
import { Alert, Button, Card, CircularProgress, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useNavigate } from 'react-router-dom';
import { DashboardContent } from 'src/layouts/dashboard';
import { useGetMealTypesQuery } from '../../../../../redux/service/mealTypeService';
import { useCreateMealMenuMutation } from '../../../../../redux/service/mealMenuService';

export default function CreateMealMenu() {
  const navigate = useNavigate();
  const [create, { isLoading }] = useCreateMealMenuMutation();
  const { data, isLoading: loadingTypes } = useGetMealTypesQuery({ page: 1, per_page: 100, status: 'active' });
  const types = data?.data?.data ?? [];
  const [form, setForm] = useState({ meal_type_id: '', menu_date: '', description: '', price: '', status: 'active' as 'active' | 'inactive' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const submit = async (event: React.FormEvent<HTMLFormElement>) => { event.preventDefault(); setErrors({}); try { await create({ meal_type_id: Number(form.meal_type_id), menu_date: form.menu_date, description: form.description, price: form.price === '' ? null : Number(form.price), status: form.status }).unwrap(); toast.success('Meal menu created'); navigate('/meal-menu'); } catch (error: any) { setErrors(error?.data?.errors ?? {}); toast.error(error?.data?.message || 'Failed to create meal menu'); } };
  return <DashboardContent><Typography variant="h4" sx={{ mb: 3 }}>Create Meal Menu</Typography><Card sx={{ p: 3, maxWidth: 700 }}>{!loadingTypes && types.length === 0 && <Alert severity="warning" sx={{ mb: 2 }}>Create an active meal type before adding a meal menu.</Alert>}<Stack component="form" spacing={2} onSubmit={submit}>{Object.entries(errors).map(([field, message]) => <Alert key={field} severity="error">{Array.isArray(message) ? message.join(' ') : message}</Alert>)}<TextField select required label="Meal type" value={form.meal_type_id} disabled={loadingTypes} error={!!errors.meal_type_id} helperText={errors.meal_type_id} onChange={(e) => setForm({ ...form, meal_type_id: e.target.value })}>{types.map((type) => <MenuItem key={type.id} value={String(type.id)}>{type.name}</MenuItem>)}</TextField>{loadingTypes && <CircularProgress size={22} />}<TextField required type="date" label="Menu date" InputLabelProps={{ shrink: true }} value={form.menu_date} error={!!errors.menu_date} helperText={errors.menu_date} onChange={(e) => setForm({ ...form, menu_date: e.target.value })} /><TextField required multiline minRows={4} label="Description" value={form.description} error={!!errors.description} helperText={errors.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /><TextField type="number" label="Price" value={form.price} error={!!errors.price} helperText={errors.price} inputProps={{ min: 0, step: '0.01' }} onChange={(e) => setForm({ ...form, price: e.target.value })} /><TextField select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as 'active' | 'inactive' })}><MenuItem value="active">Active</MenuItem><MenuItem value="inactive">Inactive</MenuItem></TextField><Stack direction="row" spacing={1}><Button type="submit" variant="contained" disabled={isLoading || loadingTypes || !types.length}>{isLoading ? 'Saving…' : 'Create Meal Menu'}</Button><Button type="button" onClick={() => navigate('/meal-menu')}>Cancel</Button></Stack></Stack></Card><ToastContainer position="top-right" autoClose={3000} /></DashboardContent>;
}
