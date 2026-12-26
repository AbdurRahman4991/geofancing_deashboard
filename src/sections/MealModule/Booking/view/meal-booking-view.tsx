import { useState } from 'react';
import { Alert, Button, Card, CircularProgress, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, MenuItem, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography } from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { DashboardContent } from 'src/layouts/dashboard';
import { useGetMealBookingsQuery, useUpdateMealBookingMutation, type MealBooking } from '../../../../../redux/service/mealBookingService';

function menuOf(booking: MealBooking) {
  return booking.mealMenu ?? booking.meal_menu ?? null;
}

function errorMessage(error: any, fallback: string) {
  const errors = error?.data?.errors;
  const first = errors && Object.values(errors).flat().find(Boolean);
  return (typeof first === 'string' ? first : null) || error?.data?.message || fallback;
}

export default function MealBookingView() {
  const [period, setPeriod] = useState('daily');
  const [page, setPage] = useState(1);
  const [cancelTarget, setCancelTarget] = useState<MealBooking | null>(null);
  const [editTarget, setEditTarget] = useState<MealBooking | null>(null);
  const [quantity, setQuantity] = useState('1');
  const { data: bookingResponse, isLoading, isFetching, isError, refetch } = useGetMealBookingsQuery({ period, page });
  const bookings = bookingResponse?.bookings.data ?? [];
  const [updateBooking, { isLoading: isUpdating }] = useUpdateMealBookingMutation();
  const isCancelling = isUpdating;

  const openQuantityEditor = (booking: MealBooking) => {
    setEditTarget(booking);
    setQuantity(String(booking.quantity ?? 1));
  };

  const handleUpdateQuantity = async () => {
    if (!editTarget) return;
    const nextQuantity = Number(quantity);
    if (!Number.isInteger(nextQuantity) || nextQuantity < 1) {
      toast.error('Quantity must be a whole number greater than zero');
      return;
    }
    try {
      await updateBooking({ id: editTarget.id, quantity: nextQuantity }).unwrap();
      toast.success('Meal quantity updated');
      setEditTarget(null);
    } catch (error: any) {
      toast.error(errorMessage(error, 'Unable to update meal quantity'));
    }
  };

  const handleReactivate = async (booking: MealBooking) => {
    try {
      await updateBooking({ id: booking.id, quantity: booking.quantity ?? 1, status: true }).unwrap();
      toast.success('Meal booking reactivated');
    } catch (error: any) {
      toast.error(errorMessage(error, 'Unable to reactivate this booking'));
    }
  };

  const handleCancel = async () => {
    if (!cancelTarget) return;
    try {
      await updateBooking({ id: cancelTarget.id, quantity: cancelTarget.quantity ?? 1, status: false }).unwrap();
      toast.success('Meal booking cancelled');
      setCancelTarget(null);
    } catch (error: any) {
      toast.error(errorMessage(error, 'Unable to cancel this booking'));
    }
  };

  return <DashboardContent>
    <Typography variant="h4" sx={{ mb: 3 }}>Meal Booking</Typography>
    <Card>
      <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} spacing={2} sx={{ p: 2 }}>
        <Typography variant="h6" sx={{ flexGrow: 1 }}>Meal bookings</Typography>
        <TextField select size="small" label="Period" value={period} onChange={(event) => { setPeriod(event.target.value); setPage(1); }} sx={{ minWidth: 140 }}>
          {['daily', 'weekly', 'monthly'].map((value) => <MenuItem key={value} value={value}>{value[0].toUpperCase() + value.slice(1)}</MenuItem>)}
        </TextField>
        <Typography variant="body2" color="text.secondary">Total meals: {bookingResponse?.summary.total_meal ?? 0}</Typography>
      </Stack>
      {!!bookingResponse?.summary.type_wise_meal.length && <Stack direction="row" spacing={1} sx={{ px: 2, pb: 2, flexWrap: 'wrap' }}>{bookingResponse.summary.type_wise_meal.map((item) => <Typography key={item.meal_type_id} variant="body2" color="text.secondary">{item.meal_type}: {item.total_meal}</Typography>)}</Stack>}
      {isError && <Alert severity="error" sx={{ m: 2 }} action={<Button color="inherit" size="small" onClick={() => refetch()}>Retry</Button>}>Unable to load meal bookings.</Alert>}
      <TableContainer><Table sx={{ minWidth: 750 }}><TableHead><TableRow>{['Employee', 'Email', 'Date', 'Meal type', 'Quantity', 'Status', 'Action'].map((label) => <TableCell key={label}>{label}</TableCell>)}</TableRow></TableHead><TableBody>
        {bookings.map((booking) => {
          const mealType = booking.meal_type?.name ?? menuOf(booking)?.mealType?.name ?? menuOf(booking)?.meal_type?.name ?? '—';
          const active = booking.status === true || booking.status === 'booked';
          return <TableRow key={booking.id} hover><TableCell>{booking.user?.name ?? '—'}</TableCell><TableCell>{booking.user?.email ?? '—'}</TableCell><TableCell>{booking.booking_date}</TableCell><TableCell>{mealType}</TableCell><TableCell>{booking.quantity ?? 1}</TableCell><TableCell>{active ? 'Booked' : 'Cancelled'}</TableCell><TableCell><Stack direction="row" spacing={1}><Button size="small" onClick={() => openQuantityEditor(booking)}>Edit quantity</Button>{active ? <Button size="small" color="error" onClick={() => setCancelTarget(booking)}>Cancel</Button> : <Button size="small" color="success" onClick={() => handleReactivate(booking)}>Reactivate</Button>}</Stack></TableCell></TableRow>;
        })}
        {(isLoading || isFetching) && bookings.length === 0 && <TableRow><TableCell colSpan={7} align="center" sx={{ py: 4 }}><CircularProgress size={24} /></TableCell></TableRow>}
        {!isLoading && !isError && bookings.length === 0 && <TableRow><TableCell colSpan={7} align="center" sx={{ py: 4 }}>No meal bookings for this period.</TableCell></TableRow>}
      </TableBody></Table></TableContainer>
      <Stack direction="row" justifyContent="flex-end" alignItems="center" spacing={2} sx={{ p: 2 }}>
        <Typography variant="body2" color="text.secondary">Page {bookingResponse?.bookings.current_page ?? page} of {bookingResponse?.bookings.last_page ?? 1}</Typography>
        <Button size="small" disabled={page <= 1 || isFetching} onClick={() => setPage((value) => value - 1)}>Previous</Button>
        <Button size="small" disabled={page >= (bookingResponse?.bookings.last_page ?? 1) || isFetching} onClick={() => setPage((value) => value + 1)}>Next</Button>
      </Stack>
    </Card>
    <Dialog open={Boolean(editTarget)} onClose={() => !isUpdating && setEditTarget(null)}>
      <DialogTitle>Update meal quantity</DialogTitle>
      <DialogContent>
        <DialogContentText sx={{ mb: 2 }}>Set the quantity for the booking on {editTarget?.booking_date}.</DialogContentText>
        <TextField autoFocus fullWidth type="number" label="Quantity" value={quantity} onChange={(event) => setQuantity(event.target.value)} inputProps={{ min: 1, step: 1 }} />
      </DialogContent>
      <DialogActions><Button onClick={() => setEditTarget(null)} disabled={isUpdating}>Close</Button><Button variant="contained" onClick={handleUpdateQuantity} disabled={isUpdating || !quantity}>{isUpdating ? 'Saving…' : 'Save quantity'}</Button></DialogActions>
    </Dialog>
    <Dialog open={Boolean(cancelTarget)} onClose={() => !isCancelling && setCancelTarget(null)}><DialogTitle>Cancel meal booking?</DialogTitle><DialogContent><DialogContentText>Cancel the booking for {cancelTarget?.booking_date}? The server may reject cancellation after the cutoff time.</DialogContentText></DialogContent><DialogActions><Button onClick={() => setCancelTarget(null)} disabled={isCancelling}>Keep booking</Button><Button color="error" variant="contained" onClick={handleCancel} disabled={isCancelling}>{isCancelling ? 'Cancelling…' : 'Cancel booking'}</Button></DialogActions></Dialog>
    <ToastContainer position="top-right" autoClose={3000} />
  </DashboardContent>;
}
