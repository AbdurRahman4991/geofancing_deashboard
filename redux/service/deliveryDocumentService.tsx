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
  status: string;
  notes?: string | null;
  challan?: DeliveryChallan & { order?: { id: number; order_number: string; geofence?: DocumentGeofence | null } };
  items: DocumentItem[];
}

interface Paginated<T> { data: T[]; current_page: number; per_page: number; total: number; last_page: number }
interface ListResponse<T> { message: string; data: Paginated<T> }
export interface GetDocumentsParams { company_id: number | string; page?: number; per_page?: number }
export interface CreateChallanArgs {
  orderId: number;
  company_id: number | string;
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

export const deliveryDocumentService = api.injectEndpoints({
  endpoints: (builder) => ({
    getDeliveryChallans: builder.query<ListResponse<DeliveryChallan>, GetDocumentsParams>({
      query: ({ company_id, page = 1, per_page = 10 }) => ({ url: 'delivery-challans', params: { company_id, page, per_page } }),
      providesTags: ['deliveryChallans'],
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
    createInvoice: builder.mutation<{ message: string; data: Invoice }, CreateInvoiceArgs>({
      query: ({ challanId, company_id, ...body }) => ({ url: `delivery-challans/${challanId}/invoice`, method: 'POST', params: { company_id }, body }),
      invalidatesTags: ['deliveryChallans', 'invoices'],
    }),
  }),
});

export const {
  useGetDeliveryChallansQuery,
  useCreateDeliveryChallanMutation,
  useGetInvoicesQuery,
  useCreateInvoiceMutation,
} = deliveryDocumentService;
