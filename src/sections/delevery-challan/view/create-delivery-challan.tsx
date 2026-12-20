import { useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { toast } from 'react-toastify';
import { DashboardContent } from 'src/layouts/dashboard';
import { getCurrentCompanyId, isSuperAdmin } from 'src/utils/auth';
import { useGetCompanyQuery } from '../../../../redux/service/companySlice';
import { useGetOrdersQuery } from '../../../../redux/service/orderSlice';
import { useCreateDeliveryChallanMutation } from '../../../../redux/service/deliveryDocumentService';
import { useGetWarehousesQuery } from '../../../../redux/service/warehouseService';

export default function CreateDeliveryChallan() {
  const currentCompanyId = getCurrentCompanyId();
  const superAdmin = isSuperAdmin();
  const { data: companiesResponse, isLoading: companiesLoading, isError: companiesError } = useGetCompanyQuery({ page: 1, limit: 100 }, { skip: !superAdmin });
  const [selectedCompanyId, setSelectedCompanyId] = useState(currentCompanyId ? String(currentCompanyId) : '');
  const companyId = superAdmin ? Number(selectedCompanyId) || 0 : currentCompanyId;
  const navigate = useNavigate();
  const { data, isLoading, isError: ordersError, refetch } = useGetOrdersQuery({ company_id: companyId, per_page: 100 }, { skip: !companyId });
  const { data: warehousesResponse, isLoading: warehousesLoading, isError: warehousesError } = useGetWarehousesQuery({ company_id: companyId, per_page: 100 }, { skip: !companyId });
  const warehouses = (warehousesResponse?.data.data ?? []).filter((warehouse) => warehouse.status === 'active');
  const orders = useMemo(() => (data?.data.data ?? []).filter((order) => ['confirmed', 'processing', 'completed', 'delivered'].includes(order.status.toLowerCase())), [data]);
  const [orderId, setOrderId] = useState('');
  const [warehouseId, setWarehouseId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [receiver, setReceiver] = useState('');
  const [vehicle, setVehicle] = useState('');
  const [notes, setNotes] = useState('');
  const [quantities, setQuantities] = useState<Record<number, string>>({});
  const [createChallan, { isLoading: saving }] = useCreateDeliveryChallanMutation();
  const order = orders.find((item) => item.id === Number(orderId));
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!companyId) { toast.error('Select a company before creating a challan.'); return; }
    if (!order) { toast.error('Select an eligible order.'); return; }
    if (!warehouseId) { toast.error('Select a warehouse.'); return; }
    const items = order.items.map((item) => ({ product_id: item.product_id, quantity: Number(quantities[item.product_id] || 0) })).filter((item) => item.quantity > 0);
    if (!items.length) { toast.error('Enter a quantity for at least one order item.'); return; }
    try {
      await createChallan({ orderId: order.id, company_id: companyId, warehouse_id: Number(warehouseId), challan_date: date, receiver_name: receiver, vehicle_number: vehicle, notes, items }).unwrap();
      toast.success('Delivery challan created');
      navigate('/delivery-challan');
    } catch (error: any) {
      const validation = Object.values(error?.data?.errors ?? {}).flat();
      toast.error(validation.join(' ') || error?.data?.message || 'Could not create delivery challan');
    }
  };
  return <DashboardContent><Box sx={{ mb: 3 }}><Typography variant="h4">Create Delivery Challan</Typography></Box><Card sx={{ p: 3, maxWidth: 900 }}><Box component="form" onSubmit={submit}><Stack spacing={2.5}>
    {superAdmin && <TextField id="challan-company" select label="Company" value={selectedCompanyId} onChange={(e) => { setSelectedCompanyId(e.target.value); setOrderId(''); setWarehouseId(''); setQuantities({}); }} required disabled={companiesLoading} helperText={companiesError ? 'Could not load companies.' : undefined}>
      {(companiesResponse?.data ?? []).map((company) => <MenuItem key={company.id} value={company.id}>{company.company_name} (#{company.id})</MenuItem>)}
    </TextField>}
    {!companyId && <Alert severity="warning">{superAdmin ? 'Select a company to load its orders.' : 'Your account has no company assigned.'}</Alert>}
    {ordersError && <Alert severity="error" action={<Button color="inherit" size="small" onClick={() => refetch()}>Retry</Button>}>Could not load orders for the selected company.</Alert>}
    <TextField id="challan-order" select label="Confirmed order" value={orderId} onChange={(e) => { setOrderId(e.target.value); setQuantities({}); }} required disabled={!companyId || isLoading || !orders.length} helperText={companyId && !isLoading && !ordersError && !orders.length ? 'No eligible orders found for this company.' : undefined}>
      {orders.map((item) => <MenuItem key={item.id} value={item.id}>{item.order_number} — {item.geofence?.firm_name ?? `Customer #${item.geofence_id}`} ({item.status})</MenuItem>)}
    </TextField>
    {order && <Box><Typography variant="subtitle1" sx={{ mb: 1 }}>Delivered quantities</Typography><Stack spacing={1.5}>{order.items.map((item) => <Stack key={item.product_id} direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}><Typography sx={{ flex: 1 }}>{item.product?.product_name ?? `Product #${item.product_id}`} · ordered {item.quantity}</Typography><TextField id={`challan-quantity-${item.product_id}`} label="Deliver quantity" type="number" size="small" value={quantities[item.product_id] ?? ''} onChange={(e) => setQuantities((current) => ({ ...current, [item.product_id]: e.target.value }))} inputProps={{ min: 0, max: Number(item.quantity), step: 'any' }} sx={{ width: { sm: 200 } }} /></Stack>)}</Stack></Box>}
    {warehousesError && <Alert severity="error">Could not load warehouses for the selected company.</Alert>}
    <TextField id="challan-warehouse" select label="Warehouse" value={warehouseId} onChange={(e) => setWarehouseId(e.target.value)} required disabled={!companyId || warehousesLoading || !warehouses.length} helperText={companyId && !warehousesLoading && !warehousesError && !warehouses.length ? 'Create an active warehouse before creating a challan.' : undefined}>
      {warehouses.map((warehouse) => <MenuItem key={warehouse.id} value={warehouse.id}>{warehouse.warehouse_name}</MenuItem>)}
    </TextField>
    <TextField id="challan-date" label="Challan date" type="date" value={date} onChange={(e) => setDate(e.target.value)} InputLabelProps={{ shrink: true }} />
    <TextField id="challan-receiver" label="Receiver name" value={receiver} onChange={(e) => setReceiver(e.target.value)} />
    <TextField id="challan-vehicle" label="Vehicle number" value={vehicle} onChange={(e) => setVehicle(e.target.value)} />
    <TextField id="challan-notes" label="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} multiline minRows={3} />
    <Stack direction="row" spacing={1}><Button type="submit" variant="contained" disabled={saving || !companyId || !order || !warehouseId}>{saving ? 'Creating…' : 'Create challan'}</Button><Button onClick={() => navigate('/delivery-challan')}>Cancel</Button></Stack>
  </Stack></Box></Card></DashboardContent>;
}
