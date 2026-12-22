import { api } from '../api/baseApi';

export interface CustomerLedgerReportParams {
  company_id?: number | string;
  from_date?: string;
  to_date?: string;
  status?: 'paid' | 'unpaid' | 'due';
  search?: string;
  page?: number;
  per_page?: number;
}

export interface CustomerLedgerReportRow {
  id: number;
  customer_code?: string | null;
  firm_name: string;
  address?: string | null;
  opening_balance: number | string;
  sales: number | string;
  paid: number | string;
  returned: number | string;
  due: number | string;
  status: 'paid' | 'unpaid' | 'due';
}

export interface CustomerLedgerReportResponse {
  message: string;
  filters: { from_date: string; to_date: string; status: string | null };
  summary: {
    total_customers: number;
    paid_customers: number;
    unpaid_customers: number;
    due_customers: number;
    total_sales: number | string;
    total_paid: number | string;
    total_returned: number | string;
    total_due: number | string;
  };
  data: CustomerLedgerReportRow[];
  pagination: { current_page: number; per_page: number; total: number; last_page: number };
}

export interface CustomerLedgerReportExportParams extends CustomerLedgerReportParams {
  export: 'pdf';
}

export const customerLedgerReportService = api.injectEndpoints({
  endpoints: (builder) => ({
    getCustomerLedgerReport: builder.query<CustomerLedgerReportResponse, CustomerLedgerReportParams>({
      query: (params) => ({ url: '/reports/customer-ledger', method: 'GET', params }),
    }),
    exportCustomerLedgerReport: builder.mutation<Blob, CustomerLedgerReportExportParams>({
      query: ({ export: exportFormat, ...params }) => ({
        url: '/reports/customer-ledger',
        method: 'GET',
        params: { ...params, export: exportFormat },
        responseHandler: (response) => response.blob(),
      }),
    }),
  }),
});

export const { useGetCustomerLedgerReportQuery, useExportCustomerLedgerReportMutation } = customerLedgerReportService;
