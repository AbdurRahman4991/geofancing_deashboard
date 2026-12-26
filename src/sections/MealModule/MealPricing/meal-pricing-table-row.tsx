import { useState } from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, IconButton, MenuItem, MenuList, Popover, TableCell, TableRow, menuItemClasses } from '@mui/material';
import { toast } from 'react-toastify';
import { Iconify } from 'src/components/iconify';
import { useRouter } from 'src/routes/hooks';
import { useDeleteMealPricingMutation, type MealPricing } from '../../../../redux/service/mealPricingService';

export function MealPricingTableRow({ row }: { row: MealPricing }) {
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [remove, { isLoading }] = useDeleteMealPricingMutation();
  const router = useRouter();
  const handleDelete = async () => {
    try { await remove(row.id).unwrap(); toast.success('Meal pricing deleted'); setConfirm(false); }
    catch (error: any) { toast.error(error?.data?.message || 'Failed to delete meal pricing'); }
  };

  return <>
    <TableRow hover>
      <TableCell>{row.year}</TableCell><TableCell>{String(row.month).padStart(2, '0')}</TableCell>
      <TableCell>{Number(row.vip_price).toFixed(2)}</TableCell><TableCell>{Number(row.normal_price).toFixed(2)}</TableCell>
      <TableCell align="right"><IconButton aria-label="Meal pricing actions" onClick={(event) => setAnchor(event.currentTarget)}><Iconify icon="eva:more-vertical-fill" /></IconButton></TableCell>
    </TableRow>
    <Popover open={Boolean(anchor)} anchorEl={anchor} onClose={() => setAnchor(null)} anchorOrigin={{ vertical: 'top', horizontal: 'left' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}>
      <MenuList disablePadding sx={{ p: 0.5, width: 130, [`& .${menuItemClasses.root}`]: { px: 1, gap: 1.5, borderRadius: 0.75 } }}>
        <MenuItem onClick={() => { setAnchor(null); router.push(`/edit/meal-price/${row.id}`); }}><Iconify icon="solar:pen-bold" />Edit</MenuItem>
        <MenuItem sx={{ color: 'error.main' }} onClick={() => { setAnchor(null); setConfirm(true); }}><Iconify icon="solar:trash-bin-trash-bold" />Delete</MenuItem>
      </MenuList>
    </Popover>
    <Dialog open={confirm} onClose={() => !isLoading && setConfirm(false)}><DialogTitle>Delete meal pricing?</DialogTitle><DialogContent><DialogContentText>Delete the pricing for {row.month}/{row.year}?</DialogContentText></DialogContent><DialogActions><Button onClick={() => setConfirm(false)} disabled={isLoading}>Cancel</Button><Button color="error" variant="contained" onClick={handleDelete} disabled={isLoading}>{isLoading ? 'Deleting…' : 'Delete'}</Button></DialogActions></Dialog>
  </>;
}
