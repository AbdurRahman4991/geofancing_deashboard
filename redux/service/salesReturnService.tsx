import { api } from '../api/baseApi';

export interface SalesReturnItem {
  id: number;
  sales_return_id: number;
  invoice_item_id: number;
  product_id: number;
  quantity: string | number;
  unit_price: string | number;
  line_total: string | number;
  product?: { id: number; product_name: string } | null;
}
export interface SalesReturn {
  id: number;
  company_id: number;
  invoice_id: number;
  delivery_challan_id: number;
  warehouse_id: number;
  return_number: string;
  return_date: string;
  reason?: string | null;
  return_amount: string | number;
  invoice?: { id: number; invoice_number: string; total: string | number; paid_amount: string | number; returned_amount: string | number; status: string } | null;
  warehouse?: { id: number; warehouse_name: string } | null;
  items: SalesReturnItem[];
}
export interface SalesReturnPage { current_page: number; data: SalesReturn[]; per_page: number; total: number; last_page: number }
export interface SalesReturnsResponse { message: string; data: SalesReturnPage }
export interface SalesReturnParams { company_id: number | string; page?: number; per_page?: number; invoice_id?: number }
export interface CreateSalesReturnArgs { invoiceId: number; company_id: number | string; return_date?: string; reason?: string; items: Array<{ invoice_item_id: number; quantity: number }> }

export const salesReturnService = api.injectEndpoints({
  endpoints: (builder) => ({
    getSalesReturns: builder.query<SalesReturnsResponse, SalesReturnParams>({
      query: ({ company_id, page = 1, per_page = 10, invoice_id }) => ({ url: 'sales-returns', params: { company_id, page, per_page, ...(invoice_id ? { invoice_id } : {}) } }),
      providesTags: ['salesReturns'],
    }),
    getSalesReturn: builder.query<{ message: string; data: SalesReturn } | SalesReturn, { id: number; company_id: number | string }>({
      query: ({ id, company_id }) => ({ url: `sales-returns/${id}`, params: { company_id } }),
      providesTags: (_result, _error, { id }) => [{ type: 'salesReturns', id }],
    }),
    createSalesReturn: builder.mutation<{ message: string; data: SalesReturn }, CreateSalesReturnArgs>({
      query: ({ invoiceId, company_id, ...body }) => ({ url: `invoices/${invoiceId}/sales-returns`, method: 'POST', params: { company_id }, body }),
      invalidatesTags: ['salesReturns', 'invoices', 'productStocks'],
    }),
  }),
});

export const { useGetSalesReturnsQuery, useGetSalesReturnQuery, useCreateSalesReturnMutation } = salesReturnService;
