import { useEffect, useState } from 'react';
import { Alert, Button, Card, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useNavigate, useParams } from 'react-router-dom';
import { DashboardContent } from 'src/layouts/dashboard';
import { useGetMealPricingQuery, useUpdateMealPricingMutation } from '../../../../../redux/service/mealPricingService';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function UpdateMealPricing() {
  const { id } = useParams<{ id: string }>();
  const pricingId = Number(id);
  const validId = Number.isInteger(pricingId) && pricingId > 0;
  const navigate = useNavigate();
  const { data: pricing, isLoading, isError } = useGetMealPricingQuery(pricingId, { skip: !validId });
  const [update, { isLoading: isSaving }] = useUpdateMealPricingMutation();
  const [form, setForm] = useState({ year: '', month: 1, vip_price: '', normal_price: '' });
  const [errors, setErrors] = useState<Record<string, string[] | string>>({});
  useEffect(() => { if (pricing) setForm({ year: String(pricing.year), month: pricing.month, vip_price: String(pricing.vip_price), normal_price: String(pricing.normal_price) }); }, [pricing]);
  const fieldError = (key: string) => { const value = errors[key]; return Array.isArray(value) ? value.join(' ') : value || ''; };
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      await update({ id: pricingId, data: { year: Number(form.year), month: form.month, vip_price: Number(form.vip_price), normal_price: Number(form.normal_price) } }).unwrap();
      toast.success('Meal pricing updated'); navigate('/meal-price');
    } catch (error: any) { setErrors(error?.data?.errors ?? {}); toast.error(error?.data?.message || 'Failed to update meal pricing'); }
  };
  if (!validId) return <DashboardContent><Alert severity="error">Invalid meal pricing ID.</Alert></DashboardContent>;
  if (isLoading) return <DashboardContent><Typography>Loading meal pricing…</Typography></DashboardContent>;
  if (isError || !pricing) return <DashboardContent><Alert severity="error">Unable to load this meal pricing record.</Alert><Button sx={{ mt: 2 }} onClick={() => navigate('/meal-price')}>Back to meal pricing</Button></DashboardContent>;

  return <DashboardContent><Typography variant="h4" sx={{ mb: 3 }}>Edit Meal Pricing</Typography><Card sx={{ p: 3, maxWidth: 640 }}><Stack component="form" spacing={2} onSubmit={submit}>
    {Object.entries(errors).map(([key, value]) => <Alert key={key} severity="error">{Array.isArray(value) ? value.join(' ') : value}</Alert>)}
    <TextField required type="number" label="Year" value={form.year} inputProps={{ min: 2000, max: 9999 }} onChange={(event) => setForm({ ...form, year: event.target.value })} error={!!fieldError('year')} helperText={fieldError('year')} />
    <TextField required select label="Month" value={form.month} onChange={(event) => setForm({ ...form, month: Number(event.target.value) })} error={!!fieldError('month')} helperText={fieldError('month')}>{MONTHS.map((month, index) => <MenuItem key={month} value={index + 1}>{month}</MenuItem>)}</TextField>
    <TextField required type="number" label="VIP price" value={form.vip_price} inputProps={{ min: 0, step: '0.01' }} onChange={(event) => setForm({ ...form, vip_price: event.target.value })} error={!!fieldError('vip_price')} helperText={fieldError('vip_price')} />
    <TextField required type="number" label="Normal price" value={form.normal_price} inputProps={{ min: 0, step: '0.01' }} onChange={(event) => setForm({ ...form, normal_price: event.target.value })} error={!!fieldError('normal_price')} helperText={fieldError('normal_price')} />
    <Stack direction="row" spacing={1}><Button type="submit" variant="contained" disabled={isSaving}>{isSaving ? 'Saving…' : 'Save Changes'}</Button><Button type="button" onClick={() => navigate('/meal-price')}>Cancel</Button></Stack>
  </Stack></Card><ToastContainer position="top-right" autoClose={3000} /></DashboardContent>;
}
