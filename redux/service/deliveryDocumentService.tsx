import { api } from '../api/baseApi';

export interface DocumentItem {
  id: number;
  product_id: number;
  quantity: string | number;
  unit_price?: string | number;
  line_total?: string | number;
  product?: { id: number; product_name: string } | null;
}

export interface DocumentGeofence {
  id: number;
  firm_name: string;
  address?: string | null;
}

export interface DeliveryChallan {
  id: number;
  order_id: number;
  challan_number: string;
  challan_date: string;
  status: string;
  receiver_name?: string | null;
  vehicle_number?: string | null;
  notes?: string | null;
  order?: { id: number; order_number: string; geofence?: DocumentGeofence | null };
  items: DocumentItem[];
  invoice?: Invoice | null;
}

export interface Invoice {
  id: number;
  delivery_challan_id: number;
  invoice_number: string;
  invoice_date: string;
  subtotal: string | number;
  discount: string | number;
  tax: string | number;
  total: string | number;
  paid_amount: string | number;
  returned_amount?: string | number;
  balance_due?: string | number;
  customer_credit?: string | number;
  status: string;
  notes?: string | null;
  challan?: DeliveryChallan & { order?: { id: number; order_number: string; geofence?: DocumentGeofence | null } };
  items: DocumentItem[];
  payments?: InvoicePayment[];
  sales_returns?: InvoiceSalesReturn[];
}

export interface InvoiceSalesReturn {
  id: number;
  invoice_id: number;
  return_number: string;
  return_date: string;
  return_amount: string | number;
  reason?: string | null;
  items: Array<DocumentItem & { sales_return_id: number; invoice_item_id: number }>;
}

export interface InvoicePayment {
  id: number;
  invoice_id: number;
  received_by: number;
  amount: string | number;
  payment_date: string;
  payment_method: 'cash' | 'bank_transfer' | 'mobile_banking' | 'card' | 'cheque' | 'other' | string;
  reference_number?: string | null;
  notes?: string | null;
  received_by_user?: { id: number; name: string } | null;
  receivedBy?: { id: number; name: string } | null;
}

interface Paginated<T> { data: T[]; current_page: number; per_page: number; total: number; last_page: number }
interface ListResponse<T> { message: string; data: Paginated<T> }
export interface GetDocumentsParams { company_id: number | string; page?: number; per_page?: number }
export interface CreateChallanArgs {
  orderId: number;
  company_id: number | string;
  warehouse_id: number;
  challan_date?: string;
  receiver_name?: string;
  vehicle_number?: string;
  notes?: string;
  items: Array<{ product_id: number; quantity: number }>;
}
export interface CreateInvoiceArgs {
  challanId: number;
  company_id: number | string;
  invoice_date?: string;
  discount?: number;
  tax?: number;
  notes?: string;
}
export interface InvoicePaymentArgs {
  invoiceId: number;
  company_id: number | string;
  amount: number;
  payment_date?: string;
  payment_method: InvoicePayment['payment_method'];
  reference_number?: string;
  notes?: string;
}

export const deliveryDocumentService = api.injectEndpoints({
  endpoints: (builder) => ({
    getDeliveryChallans: builder.query<ListResponse<DeliveryChallan>, GetDocumentsParams>({
      query: ({ company_id, page = 1, per_page = 10 }) => ({ url: 'delivery-challans', params: { company_id, page, per_page } }),
      providesTags: ['deliveryChallans'],
    }),
    printDeliveryChallan: builder.query<Blob, { id: number; company_id: number | string }>({
      query: ({ id, company_id }) => ({ url: `delivery-challans/${id}/print`, params: { company_id }, responseHandler: (response) => response.blob() }),
    }),
    createDeliveryChallan: builder.mutation<{ message: string; data: DeliveryChallan }, CreateChallanArgs>({
      query: ({ orderId, company_id, ...body }) => ({
        url: `orders/${orderId}/delivery-challans`,
        method: 'POST',
        params: { company_id },
        body: { ...body, company_id },
      }),
      invalidatesTags: ['deliveryChallans', 'orders'],
    }),
    getInvoices: builder.query<ListResponse<Invoice>, GetDocumentsParams>({
      query: ({ company_id, page = 1, per_page = 10 }) => ({ url: 'invoices', params: { company_id, page, per_page } }),
      providesTags: ['invoices'],
    }),
    printInvoice: builder.query<Blob, { id: number; company_id: number | string }>({
      query: ({ id, company_id }) => ({ url: `invoices/${id}/print`, params: { company_id }, responseHandler: (response) => response.blob() }),
    }),
    createInvoice: builder.mutation<{ message: string; data: Invoice }, CreateInvoiceArgs>({
      query: ({ challanId, company_id, ...body }) => ({ url: `delivery-challans/${challanId}/invoice`, method: 'POST', params: { company_id }, body }),
      invalidatesTags: ['deliveryChallans', 'invoices'],
    }),
    getInvoicePayments: builder.query<ListResponse<InvoicePayment>, { invoiceId: number; company_id: number | string }>({
      query: ({ invoiceId, company_id }) => ({ url: `invoices/${invoiceId}/payments`, params: { company_id } }),
      providesTags: (_result, _error, { invoiceId }) => [{ type: 'invoices', id: `payments-${invoiceId}` }],
    }),
    recordInvoicePayment: builder.mutation<{ message: string; data: Invoice }, InvoicePaymentArgs>({
      query: ({ invoiceId, company_id, ...body }) => ({ url: `invoices/${invoiceId}/payments`, method: 'POST', params: { company_id }, body }),
      invalidatesTags: (_result, _error, { invoiceId }) => ['invoices', { type: 'invoices', id: `payments-${invoiceId}` }],
    }),
  }),
});

export const {
  useGetDeliveryChallansQuery,
  useLazyPrintDeliveryChallanQuery,
  useCreateDeliveryChallanMutation,
  useGetInvoicesQuery,
  useLazyPrintInvoiceQuery,
  useCreateInvoiceMutation,
  useGetInvoicePaymentsQuery,
  useRecordInvoicePaymentMutation,
} = deliveryDocumentService;
