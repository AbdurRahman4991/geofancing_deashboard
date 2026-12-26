import { api } from '../api/baseApi';

export interface MealBooking {
  id: number;
  company_id?: number;
  user_id?: number;
  meal_type_id?: number;
  booking_date: string;
  quantity?: number;
  status: boolean | 'booked' | 'cancelled' | string;
  meal_menu_id?: number;
  user?: { id: number; name: string; email: string } | null;
  meal_type?: { id: number; name: string } | null;
  mealMenu?: {
    id: number;
    description?: string;
    price?: number | string | null;
    mealType?: { id: number; name: string } | null;
    meal_type?: { id: number; name: string } | null;
  } | null;
  meal_menu?: MealBooking['mealMenu'];
}

export interface MealBookingSummary {
  period: string;
  total_meal: number;
  type_wise_meal: Array<{ meal_type_id: number; meal_type: string; total_meal: number }>;
}

export interface MealBookingPage {
  current_page: number;
  data: MealBooking[];
  last_page: number;
  per_page: number;
  total: number;
}

export interface MealBookingsResponse {
  summary: MealBookingSummary;
  bookings: MealBookingPage;
}

export interface MealBookingSubscriptionResult { auto_booking: boolean; message: string }
export interface MealBookingOptionMenu { meal_menu_id: number; date: string; description: string; price: number | string | null }
export interface MealBookingOptionGroup { meal_type_id: number; meal_type: string; menus: MealBookingOptionMenu[] }

function unwrapBookings(response: MealBookingsResponse | { data?: MealBookingsResponse }): MealBookingsResponse {
  const payload = 'data' in response && response.data ? response.data : response as MealBookingsResponse;
  return payload;
}

function unwrapOptions(response: MealBookingOptionGroup[] | { data?: MealBookingOptionGroup[] }): MealBookingOptionGroup[] {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response.data)) return response.data;
  return [];
}

export const mealBookingService = api.injectEndpoints({
  endpoints: (builder) => ({
    getMealBookings: builder.query<MealBookingsResponse, { period: string; page?: number }>({
      query: ({ period, page = 1 }) => ({ url: 'meal-bookings', params: { period, page } }),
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
    updateMealBooking: builder.mutation<MealBooking, { id: number; quantity: number; status?: boolean }>({
      query: ({ id, ...body }) => ({ url: `meal-bookings/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['mealBookings'],
    }),
  }),
});

export const { useGetMealBookingsQuery, useGetMealBookingOptionsQuery, useConfirmMealBookingMonthMutation, useDisableMonthlyMealBookingMutation, useBookMealDayMutation, useUpdateMealBookingMutation } = mealBookingService;
