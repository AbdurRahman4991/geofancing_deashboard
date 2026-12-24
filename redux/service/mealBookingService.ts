import { api } from '../api/baseApi';

export interface MealBooking {
  id: number;
  booking_date: string;
  status: 'booked' | 'cancelled' | string;
  meal_menu_id: number;
  mealMenu?: {
    id: number;
    description?: string;
    price?: number | string | null;
    mealType?: { id: number; name: string } | null;
    meal_type?: { id: number; name: string } | null;
  } | null;
  meal_menu?: MealBooking['mealMenu'];
}

export interface MealBookingSubscriptionResult { auto_booking: boolean; message: string }
export interface MealBookingOptionMenu { meal_menu_id: number; date: string; description: string; price: number | string | null }
export interface MealBookingOptionGroup { meal_type_id: number; meal_type: string; menus: MealBookingOptionMenu[] }

function unwrapBookings(response: MealBooking[] | { data?: MealBooking[] }): MealBooking[] {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response.data)) return response.data;
  return [];
}

function unwrapOptions(response: MealBookingOptionGroup[] | { data?: MealBookingOptionGroup[] }): MealBookingOptionGroup[] {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response.data)) return response.data;
  return [];
}

export const mealBookingService = api.injectEndpoints({
  endpoints: (builder) => ({
    getMealBookings: builder.query<MealBooking[], { month: string }>({
      query: ({ month }) => ({ url: 'meal-bookings', params: { month } }),
      transformResponse: unwrapBookings,
      providesTags: ['mealBookings'],
    }),
    getMealBookingOptions: builder.query<MealBookingOptionGroup[], { month: string }>({
      query: ({ month }) => ({ url: 'meal-bookings/options', params: { month } }),
      transformResponse: unwrapOptions,
      providesTags: ['mealBookings'],
    }),
    confirmMealBookingMonth: builder.mutation<MealBookingSubscriptionResult, { meal_type_id: number }>({
      query: (body) => ({ url: 'meal-bookings/confirm-month', method: 'POST', body }),
      invalidatesTags: ['mealBookings'],
    }),
    disableMonthlyMealBooking: builder.mutation<MealBookingSubscriptionResult, void>({
      query: () => ({ url: 'meal-bookings/subscribe', method: 'DELETE' }),
      invalidatesTags: ['mealBookings'],
    }),
    bookMealDay: builder.mutation<MealBooking, { meal_type_id: number; booking_date: string }>({
      query: (body) => ({ url: 'meal-bookings/book-day', method: 'POST', body }),
      invalidatesTags: ['mealBookings'],
    }),
    cancelMealBooking: builder.mutation<MealBooking, number>({
      query: (id) => ({ url: `meal-bookings/${id}/cancel`, method: 'PATCH' }),
      invalidatesTags: ['mealBookings'],
    }),
  }),
});

export const { useGetMealBookingsQuery, useGetMealBookingOptionsQuery, useConfirmMealBookingMonthMutation, useDisableMonthlyMealBookingMutation, useBookMealDayMutation, useCancelMealBookingMutation } = mealBookingService;
