import { useState } from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, IconButton, MenuItem, MenuList, Popover, TableCell, TableRow, menuItemClasses } from '@mui/material';
import { toast } from 'react-toastify';
import { Iconify } from 'src/components/iconify';
import { useRouter } from 'src/routes/hooks';
import { useDeleteMealTypeMutation, type MealType } from '../../../../redux/service/mealTypeService';

export function MealTypeTableRow({ row }: { row: MealType }) {
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [remove, { isLoading }] = useDeleteMealTypeMutation();
  const router = useRouter();
  const handleDelete = async () => { try { await remove(row.id).unwrap(); toast.success('Meal type deleted'); setConfirm(false); } catch (error: any) { toast.error(error?.data?.message || 'Failed to delete meal type'); } };
  return <>
    <TableRow hover><TableCell>{row.name}</TableCell><TableCell sx={{ maxWidth: 420 }}>{row.description || '—'}</TableCell><TableCell sx={{ textTransform: 'capitalize' }}>{row.status}</TableCell><TableCell align="right"><IconButton aria-label="Meal type actions" onClick={(event) => setAnchor(event.currentTarget)}><Iconify icon="eva:more-vertical-fill" /></IconButton></TableCell></TableRow>
    <Popover open={Boolean(anchor)} anchorEl={anchor} onClose={() => setAnchor(null)} anchorOrigin={{ vertical: 'top', horizontal: 'left' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}><MenuList disablePadding sx={{ p: 0.5, width: 130, [`& .${menuItemClasses.root}`]: { px: 1, gap: 1.5, borderRadius: 0.75 } }}><MenuItem onClick={() => { setAnchor(null); router.push(`/edit/meal-type/${row.id}`); }}><Iconify icon="solar:pen-bold" />Edit</MenuItem><MenuItem sx={{ color: 'error.main' }} onClick={() => { setAnchor(null); setConfirm(true); }}><Iconify icon="solar:trash-bin-trash-bold" />Delete</MenuItem></MenuList></Popover>
    <Dialog open={confirm} onClose={() => !isLoading && setConfirm(false)}><DialogTitle>Delete meal type?</DialogTitle><DialogContent><DialogContentText>Delete “{row.name}”?</DialogContentText></DialogContent><DialogActions><Button onClick={() => setConfirm(false)} disabled={isLoading}>Cancel</Button><Button color="error" variant="contained" onClick={handleDelete} disabled={isLoading}>{isLoading ? 'Deleting…' : 'Delete'}</Button></DialogActions></Dialog>
  </>;
}
