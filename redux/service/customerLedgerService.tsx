import { api } from '../api/baseApi';

export interface CustomerLedgerCustomer {
  id: number;
  customer_code?: string | null;
  firm_name: string;
  address?: string | null;
}

export interface CustomerLedgerSummary extends CustomerLedgerCustomer {
  sales: string | number;
  paid: string | number;
  returned: string | number;
  due: string | number;
}

export interface CustomerLedgerTransaction {
  date: string;
  type: 'invoice' | 'payment' | 'sales_return' | string;
  reference?: string | null;
  invoice_id: number;
  invoice_number?: string | null;
  debit: string | number;
  credit: string | number;
  balance: string | number;
}

export interface CustomerLedgerDetail {
  customer: CustomerLedgerCustomer;
  period: { from?: string | null; to?: string | null };
  opening_balance: string | number;
  transactions: CustomerLedgerTransaction[];
  closing_balance: string | number;
}

interface Paginated<T> { data: T[]; current_page: number; per_page: number; total: number; last_page: number }
interface ListResponse<T> { message?: string; data: Paginated<T> }
export interface CustomerLedgerListParams { company_id: number | string; page?: number; per_page?: number; search?: string }
export interface CustomerLedgerDetailParams { customerId: number; company_id: number | string; from?: string; to?: string }

export const customerLedgerService = api.injectEndpoints({
  endpoints: (builder) => ({
    getCustomerLedger: builder.query<ListResponse<CustomerLedgerSummary>, CustomerLedgerListParams>({
      query: ({ company_id, page = 1, per_page = 20, search }) => ({
        url: 'customers/ledger',
        params: { company_id, page, per_page, ...(search ? { search } : {}) },
      }),
      providesTags: ['invoices', 'salesReturns'],
    }),
    getCustomerLedgerDetail: builder.query<{ message?: string; data: CustomerLedgerDetail } | CustomerLedgerDetail, CustomerLedgerDetailParams>({
      query: ({ customerId, company_id, from, to }) => ({
        url: `customers/${customerId}/ledger`,
        params: { company_id, ...(from ? { from } : {}), ...(to ? { to } : {}) },
      }),
      providesTags: ['invoices', 'salesReturns'],
    }),
    exportCustomerLedgerPdf: builder.mutation<Blob, CustomerLedgerDetailParams>({
      query: ({ customerId, company_id, from, to }) => ({
        url: `customers/${customerId}/ledger`,
        params: { company_id, export: 'pdf', ...(from ? { from } : {}), ...(to ? { to } : {}) },
        responseHandler: (response) => response.blob(),
      }),
    }),
  }),
});

export const { useGetCustomerLedgerQuery, useGetCustomerLedgerDetailQuery, useExportCustomerLedgerPdfMutation } = customerLedgerService;
