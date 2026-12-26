import { api } from '../api/baseApi';

export type MealBillStatus = 'due' | 'partial' | 'paid' | 'credit';
export type MealTransactionType = 'advance' | 'bill_charge' | 'collection' | 'refund';

export interface MealTransaction {
  id: number;
  company_id: number;
  user_id: number;
  meal_bill_id: number | null;
  created_by: number;
  type: MealTransactionType;
  amount: string | number;
  transaction_date: string;
  payment_method?: string | null;
  reference?: string | null;
  notes?: string | null;
  user?: { id: number; name: string; email: string } | null;
  bill?: { id: number; year: number; month: number; status: MealBillStatus } | null;
}

export interface MealBill {
  id: number;
  company_id: number;
  user_id: number;
  year: number;
  month: number;
  normal_quantity: number;
  vip_quantity: number;
  normal_unit_price: string | number;
  vip_unit_price: string | number;
  total_amount: string | number;
  opening_balance: string | number;
  paid_amount: string | number;
  closing_balance: string | number;
  status: MealBillStatus;
  user?: { id: number; name: string; email: string } | null;
  transactions?: MealTransaction[];
}

export interface MealBillPage {
  current_page: number;
  data: MealBill[];
  per_page: number;
  total: number;
  last_page: number;
}

export interface MealTransactionPage {
  current_page: number;
  data: MealTransaction[];
  per_page: number;
  total: number;
  last_page: number;
}

export interface MealBillsResponse { message?: string; data: MealBillPage }
export interface MealTransactionsResponse { message?: string; data: MealTransactionPage }
export interface MealBillFilters { page?: number; per_page?: number; year?: number; month?: number; status?: MealBillStatus; user_id?: number }
export interface MealTransactionFilters { page?: number; per_page?: number; type?: MealTransactionType; user_id?: number }
export interface MealBillGenerateInput { user_id?: number; company_id?: number; year: number; month: number }
export interface MealAdvanceInput { user_id?: number; company_id?: number; amount: number; payment_method?: string; reference?: string; notes?: string }
export interface MealPaymentInput { amount: number; payment_method?: string; reference?: string; notes?: string }

function unwrapBill(response: { data?: MealBill } | MealBill): MealBill {
  return 'data' in response && response.data ? response.data : response as MealBill;
}

export const mealBillingService = api.injectEndpoints({
  endpoints: (builder) => ({
    getMealBills: builder.query<MealBillsResponse, MealBillFilters | void>({
      query: (params) => ({ url: 'meal-bills', params: { page: params?.page, per_page: params?.per_page, year: params?.year, month: params?.month, status: params?.status, user_id: params?.user_id } }),
      providesTags: ['mealBills'],
    }),
    getMealBill: builder.query<MealBill, number>({
      query: (id) => `meal-bills/${id}`,
      transformResponse: unwrapBill,
      providesTags: (_result, _error, id) => [{ type: 'mealBills', id }],
    }),
    getMealBillTransactions: builder.query<MealTransactionsResponse, MealTransactionFilters | void>({
      query: (params) => ({ url: 'meal-bills/transactions', params: { page: params?.page, per_page: params?.per_page, type: params?.type, user_id: params?.user_id } }),
      providesTags: ['mealBills'],
    }),
    generateMealBill: builder.mutation<MealBill, MealBillGenerateInput>({
      query: (body) => ({ url: 'meal-bills/generate', method: 'POST', body }),
      transformResponse: unwrapBill,
      invalidatesTags: ['mealBills'],
    }),
    recordMealAdvance: builder.mutation<MealTransaction, MealAdvanceInput>({
      query: (body) => ({ url: 'meal-bills/advance', method: 'POST', body }),
      transformResponse: (response: { data?: MealTransaction } | MealTransaction) => 'data' in response && response.data ? response.data : response as MealTransaction,
      invalidatesTags: ['mealBills'],
    }),
    collectMealPayment: builder.mutation<MealBill, { id: number; data: MealPaymentInput }>({
      query: ({ id, data }) => ({ url: `meal-bills/${id}/payments`, method: 'POST', body: data }),
      transformResponse: unwrapBill,
      invalidatesTags: (_result, _error, { id }) => ['mealBills', { type: 'mealBills', id }],
    }),
    refundMealPayment: builder.mutation<MealBill, { id: number; data: MealPaymentInput }>({
      query: ({ id, data }) => ({ url: `meal-bills/${id}/refunds`, method: 'POST', body: data }),
      transformResponse: unwrapBill,
      invalidatesTags: (_result, _error, { id }) => ['mealBills', { type: 'mealBills', id }],
    }),
  }),
});

export const { useGetMealBillsQuery, useGetMealBillQuery, useGetMealBillTransactionsQuery, useGenerateMealBillMutation, useRecordMealAdvanceMutation, useCollectMealPaymentMutation, useRefundMealPaymentMutation } = mealBillingService;
