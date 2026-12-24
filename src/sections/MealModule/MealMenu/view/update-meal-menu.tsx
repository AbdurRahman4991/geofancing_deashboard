import { useEffect, useState } from 'react';
import { Alert, Button, Card, CircularProgress, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useNavigate, useParams } from 'react-router-dom';
import { DashboardContent } from 'src/layouts/dashboard';
import { useGetMealTypesQuery } from '../../../../../redux/service/mealTypeService';
import { useGetMealMenuQuery, useUpdateMealMenuMutation } from '../../../../../redux/service/mealMenuService';

export default function UpdateMealMenu() {
  const { id } = useParams<{ id: string }>();
  const menuId = Number(id);
  const validId = Number.isInteger(menuId) && menuId > 0;
  const navigate = useNavigate();
  const { data: menu, isLoading, isError } = useGetMealMenuQuery(menuId, { skip: !validId });
  const { data: typesResponse, isLoading: loadingTypes } = useGetMealTypesQuery({ page: 1, per_page: 100 });
  const [update, { isLoading: isSaving }] = useUpdateMealMenuMutation();
  const types = typesResponse?.data?.data ?? [];
  const [form, setForm] = useState({ meal_type_id: '', menu_date: '', description: '', price: '', status: 'active' as 'active' | 'inactive' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  useEffect(() => { if (menu) setForm({ meal_type_id: String(menu.meal_type_id), menu_date: menu.menu_date.slice(0, 10), description: menu.description, price: menu.price == null ? '' : String(menu.price), status: menu.status }); }, [menu]);
  const submit = async (event: React.FormEvent<HTMLFormElement>) => { event.preventDefault(); setErrors({}); try { await update({ id: menuId, data: { meal_type_id: Number(form.meal_type_id), menu_date: form.menu_date, description: form.description, price: form.price === '' ? null : Number(form.price), status: form.status } }).unwrap(); toast.success('Meal menu updated'); navigate('/meal-menu'); } catch (error: any) { setErrors(error?.data?.errors ?? {}); toast.error(error?.data?.message || 'Failed to update meal menu'); } };
  if (!validId) return <DashboardContent><Alert severity="error">Invalid meal menu ID.</Alert></DashboardContent>;
  if (isLoading || loadingTypes) return <DashboardContent><CircularProgress /></DashboardContent>;
  if (isError || !menu) return <DashboardContent><Alert severity="error">Unable to load this meal menu.</Alert><Button sx={{ mt: 2 }} onClick={() => navigate('/meal-menu')}>Back to meal menus</Button></DashboardContent>;
  return <DashboardContent><Typography variant="h4" sx={{ mb: 3 }}>Edit Meal Menu</Typography><Card sx={{ p: 3, maxWidth: 700 }}><Stack component="form" spacing={2} onSubmit={submit}>{Object.entries(errors).map(([field, message]) => <Alert key={field} severity="error">{Array.isArray(message) ? message.join(' ') : message}</Alert>)}<TextField select required label="Meal type" value={form.meal_type_id} error={!!errors.meal_type_id} helperText={errors.meal_type_id} onChange={(e) => setForm({ ...form, meal_type_id: e.target.value })}>{types.map((type) => <MenuItem key={type.id} value={String(type.id)}>{type.name}{type.status === 'inactive' ? ' (Inactive)' : ''}</MenuItem>)}</TextField><TextField required type="date" label="Menu date" InputLabelProps={{ shrink: true }} value={form.menu_date} error={!!errors.menu_date} helperText={errors.menu_date} onChange={(e) => setForm({ ...form, menu_date: e.target.value })} /><TextField required multiline minRows={4} label="Description" value={form.description} error={!!errors.description} helperText={errors.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /><TextField type="number" label="Price" value={form.price} error={!!errors.price} helperText={errors.price} inputProps={{ min: 0, step: '0.01' }} onChange={(e) => setForm({ ...form, price: e.target.value })} /><TextField select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as 'active' | 'inactive' })}><MenuItem value="active">Active</MenuItem><MenuItem value="inactive">Inactive</MenuItem></TextField><Stack direction="row" spacing={1}><Button type="submit" variant="contained" disabled={isSaving}>{isSaving ? 'Saving…' : 'Save Changes'}</Button><Button type="button" onClick={() => navigate('/meal-menu')}>Cancel</Button></Stack></Stack></Card><ToastContainer position="top-right" autoClose={3000} /></DashboardContent>;
}
