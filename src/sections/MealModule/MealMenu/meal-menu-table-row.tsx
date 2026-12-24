import { useState } from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, IconButton, MenuItem, MenuList, Popover, TableCell, TableRow, menuItemClasses } from '@mui/material';
import { toast } from 'react-toastify';
import { Iconify } from 'src/components/iconify';
import { useRouter } from 'src/routes/hooks';
import { useDeleteMealMenuMutation, type MealMenu } from '../../../../redux/service/mealMenuService';

export function MealMenuTableRow({ row }: { row: MealMenu }) {
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [remove, { isLoading }] = useDeleteMealMenuMutation();
  const router = useRouter();
  const typeName = row.mealType?.name ?? row.meal_type?.name ?? `Meal type #${row.meal_type_id}`;
  const handleDelete = async () => { try { await remove(row.id).unwrap(); toast.success('Meal menu deleted'); setConfirm(false); } catch (error: any) { toast.error(error?.data?.message || 'Failed to delete meal menu'); } };
  return <>
    <TableRow hover><TableCell>{row.menu_date}</TableCell><TableCell>{typeName}</TableCell><TableCell sx={{ maxWidth: 360 }}>{row.description}</TableCell><TableCell>{row.price == null || row.price === '' ? '—' : Number(row.price).toFixed(2)}</TableCell><TableCell sx={{ textTransform: 'capitalize' }}>{row.status}</TableCell><TableCell align="right"><IconButton aria-label="Meal menu actions" onClick={(event) => setAnchor(event.currentTarget)}><Iconify icon="eva:more-vertical-fill" /></IconButton></TableCell></TableRow>
    <Popover open={Boolean(anchor)} anchorEl={anchor} onClose={() => setAnchor(null)} anchorOrigin={{ vertical: 'top', horizontal: 'left' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}><MenuList disablePadding sx={{ p: 0.5, width: 130, [`& .${menuItemClasses.root}`]: { px: 1, gap: 1.5, borderRadius: 0.75 } }}><MenuItem onClick={() => { setAnchor(null); router.push(`/edit/meal-menu/${row.id}`); }}><Iconify icon="solar:pen-bold" />Edit</MenuItem><MenuItem sx={{ color: 'error.main' }} onClick={() => { setAnchor(null); setConfirm(true); }}><Iconify icon="solar:trash-bin-trash-bold" />Delete</MenuItem></MenuList></Popover>
    <Dialog open={confirm} onClose={() => !isLoading && setConfirm(false)}><DialogTitle>Delete meal menu?</DialogTitle><DialogContent><DialogContentText>Delete the {typeName} menu for {row.menu_date}?</DialogContentText></DialogContent><DialogActions><Button onClick={() => setConfirm(false)} disabled={isLoading}>Cancel</Button><Button color="error" variant="contained" onClick={handleDelete} disabled={isLoading}>{isLoading ? 'Deleting…' : 'Delete'}</Button></DialogActions></Dialog>
  </>;
}
