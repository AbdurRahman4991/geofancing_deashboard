import { useState } from 'react';
import { toast } from 'react-toastify';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import MenuItem, { menuItemClasses } from '@mui/material/MenuItem';
import MenuList from '@mui/material/MenuList';
import Popover from '@mui/material/Popover';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';

import { useRouter } from 'src/routes/hooks';
import { Iconify } from 'src/components/iconify';
import { useDeleteMenuPermissionMutation, type MenuPermission } from '../../../redux/service/menuPermissionSlice';

export function UserTableRow({ row }: { row: MenuPermission }) {
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteAssignment, { isLoading }] = useDeleteMenuPermissionMutation();
  const router = useRouter();

  const handleDelete = async () => {
    try {
      await deleteAssignment(row.id).unwrap();
      toast.success('Menu permission deleted successfully');
      setConfirmDelete(false);
    } catch (error: any) {
      toast.error(error?.data?.message || 'Failed to delete menu permission');
    }
  };

  return (
    <>
      <TableRow hover>
        <TableCell>{row.menu?.name ?? `Menu #${row.menu_id}`}</TableCell>
        <TableCell>{row.menu?.module?.name ?? '-'}</TableCell>
        <TableCell>{row.permission?.name ?? `Permission #${row.permission_id}`}</TableCell>
        <TableCell>{row.permission?.guard_name ?? '-'}</TableCell>
        <TableCell>{row.created_at ? new Date(row.created_at).toLocaleDateString() : '-'}</TableCell>
        <TableCell align="right"><IconButton aria-label="Menu permission actions" onClick={(event) => setAnchor(event.currentTarget)}><Iconify icon="eva:more-vertical-fill" /></IconButton></TableCell>
      </TableRow>
      <Popover open={Boolean(anchor)} anchorEl={anchor} onClose={() => setAnchor(null)} anchorOrigin={{ vertical: 'top', horizontal: 'left' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}>
        <MenuList disablePadding sx={{ p: 0.5, width: 140, display: 'flex', flexDirection: 'column', [`& .${menuItemClasses.root}`]: { px: 1, gap: 2, borderRadius: 0.75 } }}>
          <MenuItem onClick={() => { setAnchor(null); router.push(`/menu-permission/edit-menu-permission/${row.id}`); }}><Iconify icon="solar:pen-bold" />Edit</MenuItem>
          <MenuItem onClick={() => { setAnchor(null); setConfirmDelete(true); }} sx={{ color: 'error.main' }}><Iconify icon="solar:trash-bin-trash-bold" />Delete</MenuItem>
        </MenuList>
      </Popover>
      <Dialog open={confirmDelete} onClose={() => !isLoading && setConfirmDelete(false)}>
        <DialogTitle>Delete menu permission?</DialogTitle>
        <DialogContent><DialogContentText>This removes the permission assignment for {row.menu?.name ?? `menu #${row.menu_id}`}.</DialogContentText></DialogContent>
        <DialogActions><Button onClick={() => setConfirmDelete(false)} disabled={isLoading}>Cancel</Button><Button onClick={handleDelete} color="error" variant="contained" disabled={isLoading}>{isLoading ? 'Deleting...' : 'Delete'}</Button></DialogActions>
      </Dialog>
    </>
  );
}
