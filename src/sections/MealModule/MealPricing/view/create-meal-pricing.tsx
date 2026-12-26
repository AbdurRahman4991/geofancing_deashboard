import { useState } from 'react';
import { Alert, Button, Card, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useNavigate } from 'react-router-dom';
import { DashboardContent } from 'src/layouts/dashboard';
import { useCreateMealPricingMutation } from '../../../../../redux/service/mealPricingService';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function CreateMealPricing() {
  const navigate = useNavigate();
  const [create, { isLoading }] = useCreateMealPricingMutation();
  const now = new Date();
  const [form, setForm] = useState({ year: now.getFullYear(), month: now.getMonth() + 1, vip_price: '', normal_price: '' });
  const [errors, setErrors] = useState<Record<string, string[] | string>>({});
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      await create({ ...form, vip_price: Number(form.vip_price), normal_price: Number(form.normal_price) }).unwrap();
      toast.success('Meal pricing created'); navigate('/meal-price');
    } catch (error: any) { setErrors(error?.data?.errors ?? {}); toast.error(error?.data?.message || 'Failed to create meal pricing'); }
  };
  const fieldError = (key: string) => { const value = errors[key]; return Array.isArray(value) ? value.join(' ') : value || ''; };

  return <DashboardContent><Typography variant="h4" sx={{ mb: 3 }}>Create Meal Pricing</Typography><Card sx={{ p: 3, maxWidth: 640 }}><Stack component="form" spacing={2} onSubmit={submit}>
    {Object.entries(errors).map(([key, value]) => <Alert key={key} severity="error">{Array.isArray(value) ? value.join(' ') : value}</Alert>)}
    <TextField required type="number" label="Year" value={form.year} inputProps={{ min: 2000, max: 9999 }} onChange={(event) => setForm({ ...form, year: Number(event.target.value) })} error={!!fieldError('year')} helperText={fieldError('year')} />
    <TextField required select label="Month" value={form.month} onChange={(event) => setForm({ ...form, month: Number(event.target.value) })} error={!!fieldError('month')} helperText={fieldError('month')}>{MONTHS.map((month, index) => <MenuItem key={month} value={index + 1}>{month}</MenuItem>)}</TextField>
    <TextField required type="number" label="VIP price" value={form.vip_price} inputProps={{ min: 0, step: '0.01' }} onChange={(event) => setForm({ ...form, vip_price: event.target.value })} error={!!fieldError('vip_price')} helperText={fieldError('vip_price')} />
    <TextField required type="number" label="Normal price" value={form.normal_price} inputProps={{ min: 0, step: '0.01' }} onChange={(event) => setForm({ ...form, normal_price: event.target.value })} error={!!fieldError('normal_price')} helperText={fieldError('normal_price')} />
    <Stack direction="row" spacing={1}><Button type="submit" variant="contained" disabled={isLoading}>{isLoading ? 'Saving…' : 'Create Meal Pricing'}</Button><Button type="button" onClick={() => navigate('/meal-price')}>Cancel</Button></Stack>
  </Stack></Card><ToastContainer position="top-right" autoClose={3000} /></DashboardContent>;
}
