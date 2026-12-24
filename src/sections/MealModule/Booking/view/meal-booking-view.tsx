import { useState } from 'react';
import { Alert, Button, Card, CircularProgress, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography } from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { DashboardContent } from 'src/layouts/dashboard';
import { useBookMealDayMutation, useCancelMealBookingMutation, useConfirmMealBookingMonthMutation, useDisableMonthlyMealBookingMutation, useGetMealBookingOptionsQuery, useGetMealBookingsQuery, type MealBooking } from '../../../../../redux/service/mealBookingService';

function currentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function menuOf(booking: MealBooking) {
  return booking.mealMenu ?? booking.meal_menu ?? null;
}

function errorMessage(error: any, fallback: string) {
  const errors = error?.data?.errors;
  const first = errors && Object.values(errors).flat().find(Boolean);
  return (typeof first === 'string' ? first : null) || error?.data?.message || fallback;
}

export default function MealBookingView() {
  const [month, setMonth] = useState(currentMonth);
  const isCurrentMonth = month === currentMonth();
  const [cancelTarget, setCancelTarget] = useState<MealBooking | null>(null);
  const [bookingMenuId, setBookingMenuId] = useState<number | null>(null);
  const { data: bookings = [], isLoading, isFetching, isError, refetch } = useGetMealBookingsQuery({ month });
  const { data: optionGroups = [], isLoading: loadingOptions, isError: optionsError, refetch: refetchOptions } = useGetMealBookingOptionsQuery({ month });
  const [confirmMonth, { isLoading: confirmingMonth }] = useConfirmMealBookingMonthMutation();
  const [disableMonthly, { isLoading: disablingMonthly }] = useDisableMonthlyMealBookingMutation();
  const [bookDay] = useBookMealDayMutation();
  const [cancel, { isLoading: isCancelling }] = useCancelMealBookingMutation();

  const handleConfirmMonth = async (mealTypeId: number) => {
    try {
      const result = await confirmMonth({ meal_type_id: mealTypeId }).unwrap();
      toast.success(result.message || 'Monthly meal booking confirmed');
    } catch (error: any) {
      toast.error(errorMessage(error, 'Unable to confirm monthly meal booking'));
    }
  };

  const handleDisableMonthly = async () => {
    try {
      const result = await disableMonthly().unwrap();
      toast.success(result.message || 'Monthly meal auto booking disabled');
    } catch (error: any) {
      toast.error(errorMessage(error, 'Unable to disable monthly meal booking'));
    }
  };

  const handleBookDay = async (mealTypeId: number, date: string, menuId: number) => {
    setBookingMenuId(menuId);
    try {
      await bookDay({ meal_type_id: mealTypeId, booking_date: date }).unwrap();
      toast.success('Meal booked for this date');
    } catch (error: any) {
      toast.error(errorMessage(error, 'Unable to book this meal'));
    } finally {
      setBookingMenuId(null);
    }
  };

  const handleCancel = async () => {
    if (!cancelTarget) return;
    try {
      await cancel(cancelTarget.id).unwrap();
      toast.success('Meal booking cancelled');
      setCancelTarget(null);
    } catch (error: any) {
      toast.error(errorMessage(error, 'Unable to cancel this booking'));
    }
  };

  return <DashboardContent>
    <Typography variant="h4" sx={{ mb: 3 }}>Meal Booking</Typography>
    <Card sx={{ mb: 3 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }} sx={{ p: 2 }}>
        <Typography variant="h6" sx={{ flexGrow: 1 }}>Choose monthly booking</Typography>
        <TextField size="small" type="month" label="Month" value={month} onChange={(event) => setMonth(event.target.value)} InputLabelProps={{ shrink: true }} />
        <Button variant="outlined" color="inherit" onClick={handleDisableMonthly} disabled={disablingMonthly}>{disablingMonthly ? 'Disabling…' : 'Disable Monthly Booking'}</Button>
      </Stack>
      {optionsError && <Alert severity="error" sx={{ mx: 2, mb: 2 }} action={<Button color="inherit" size="small" onClick={() => refetchOptions()}>Retry</Button>}>Unable to load meal booking options.</Alert>}
      {loadingOptions ? <Stack alignItems="center" sx={{ py: 4 }}><CircularProgress size={24} /></Stack> : optionGroups.length === 0 ? <Typography color="text.secondary" sx={{ p: 2 }}>No active meal menus are available for this month.</Typography> : <Stack spacing={2} sx={{ p: 2, pt: 0 }}>
        {optionGroups.map((group) => <Card variant="outlined" key={group.meal_type_id}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems={{ sm: 'center' }} sx={{ p: 2 }}><Typography variant="subtitle1" sx={{ flexGrow: 1 }}>{group.meal_type}</Typography><Button size="small" variant="contained" onClick={() => handleConfirmMonth(group.meal_type_id)} disabled={confirmingMonth || !isCurrentMonth}>{confirmingMonth ? 'Confirming…' : 'Confirm current month'}</Button></Stack>
          <TableContainer><Table size="small"><TableHead><TableRow>{['Date', 'Menu', 'Price', ''].map((label, index) => <TableCell key={`${label}-${index}`}>{label}</TableCell>)}</TableRow></TableHead><TableBody>{group.menus.map((menu) => <TableRow key={menu.meal_menu_id}><TableCell>{menu.date}</TableCell><TableCell>{menu.description}</TableCell><TableCell>{menu.price == null || menu.price === '' ? '—' : Number(menu.price).toFixed(2)}</TableCell><TableCell align="right"><Button size="small" onClick={() => handleBookDay(group.meal_type_id, menu.date, menu.meal_menu_id)} disabled={bookingMenuId !== null}>{bookingMenuId === menu.meal_menu_id ? 'Booking…' : 'Book this day'}</Button></TableCell></TableRow>)}</TableBody></Table></TableContainer>
        </Card>)}
      </Stack>}
      {!isCurrentMonth && !loadingOptions && optionGroups.length > 0 && <Typography variant="caption" color="text.secondary" sx={{ display: 'block', px: 2, pb: 2 }}>Monthly confirmation applies to the current month. Individual menu dates can still be booked.</Typography>}
    </Card>
    <Card>
      <Typography variant="h6" sx={{ p: 2, pb: 0 }}>Your bookings for {month}</Typography>
      {isError && <Alert severity="error" sx={{ m: 2 }} action={<Button color="inherit" size="small" onClick={() => refetch()}>Retry</Button>}>Unable to load meal bookings.</Alert>}
      <TableContainer><Table sx={{ minWidth: 750 }}><TableHead><TableRow>{['Date', 'Meal type', 'Menu', 'Price', 'Status', 'Action'].map((label) => <TableCell key={label}>{label}</TableCell>)}</TableRow></TableHead><TableBody>
        {bookings.map((booking) => {
          const menu = menuOf(booking);
          const mealType = menu?.mealType?.name ?? menu?.meal_type?.name ?? '—';
          return <TableRow key={booking.id} hover><TableCell>{booking.booking_date}</TableCell><TableCell>{mealType}</TableCell><TableCell sx={{ maxWidth: 360 }}>{menu?.description || '—'}</TableCell><TableCell>{menu?.price == null || menu.price === '' ? '—' : Number(menu.price).toFixed(2)}</TableCell><TableCell sx={{ textTransform: 'capitalize' }}>{booking.status}</TableCell><TableCell><Button size="small" color="error" disabled={booking.status === 'cancelled'} onClick={() => setCancelTarget(booking)}>Cancel booking</Button></TableCell></TableRow>;
        })}
        {(isLoading || isFetching) && bookings.length === 0 && <TableRow><TableCell colSpan={6} align="center" sx={{ py: 4 }}><CircularProgress size={24} /></TableCell></TableRow>}
        {!isLoading && !isError && bookings.length === 0 && <TableRow><TableCell colSpan={6} align="center" sx={{ py: 4 }}>No meal bookings for this month.</TableCell></TableRow>}
      </TableBody></Table></TableContainer>
    </Card>
    <Dialog open={Boolean(cancelTarget)} onClose={() => !isCancelling && setCancelTarget(null)}><DialogTitle>Cancel meal booking?</DialogTitle><DialogContent><DialogContentText>Cancel the booking for {cancelTarget?.booking_date}? The server may reject cancellation after the cutoff time.</DialogContentText></DialogContent><DialogActions><Button onClick={() => setCancelTarget(null)} disabled={isCancelling}>Keep booking</Button><Button color="error" variant="contained" onClick={handleCancel} disabled={isCancelling}>{isCancelling ? 'Cancelling…' : 'Cancel booking'}</Button></DialogActions></Dialog>
    <ToastContainer position="top-right" autoClose={3000} />
  </DashboardContent>;
}
