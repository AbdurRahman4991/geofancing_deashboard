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
import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { useRouter } from 'src/routes/hooks';
import { useDeleteDesignationMutation, type Designation } from '../../../redux/service/designationSlice';

type DesignationTableRowProps = { row: Designation; selected: boolean; onSelectRow: () => void };

export function UserTableRow({ row }: DesignationTableRowProps) {
  const router = useRouter();
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteDesignation, { isLoading }] = useDeleteDesignationMutation();

  const handleDelete = async () => {
    try {
      await deleteDesignation(row.id).unwrap();
      toast.success('Designation deleted successfully');
      setConfirmDelete(false);
    } catch (error: any) {
      toast.error(error?.data?.message || 'Failed to delete designation');
    }
  };

  return (
    <>
      <TableRow hover>
        <TableCell />
        <TableCell component="th" scope="row">{row.name}</TableCell>
        <TableCell>{row.company?.company_name || `Company #${row.company_id}`}</TableCell>
        <TableCell>{row.description || '-'}</TableCell>
        <TableCell><Label color={row.status.toLowerCase() === 'active' ? 'success' : 'error'}>{row.status}</Label></TableCell>
        <TableCell align="right"><IconButton aria-label={`Actions for ${row.name}`} onClick={(event) => setAnchor(event.currentTarget)}><Iconify icon="eva:more-vertical-fill" /></IconButton></TableCell>
      </TableRow>
      <Popover open={Boolean(anchor)} anchorEl={anchor} onClose={() => setAnchor(null)} anchorOrigin={{ vertical: 'top', horizontal: 'left' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}>
        <MenuList disablePadding sx={{ p: 0.5, width: 140, display: 'flex', flexDirection: 'column', [`& .${menuItemClasses.root}`]: { px: 1, gap: 2, borderRadius: 0.75 } }}>
          <MenuItem onClick={() => { setAnchor(null); router.push(`/designation/edit-designation/${row.id}`); }}><Iconify icon="solar:pen-bold" />Edit</MenuItem>
          <MenuItem onClick={() => { setAnchor(null); setConfirmDelete(true); }} sx={{ color: 'error.main' }}><Iconify icon="solar:trash-bin-trash-bold" />Delete</MenuItem>
        </MenuList>
      </Popover>
      <Dialog open={confirmDelete} onClose={() => !isLoading && setConfirmDelete(false)}>
        <DialogTitle>Delete designation?</DialogTitle>
        <DialogContent><DialogContentText>Are you sure you want to delete "{row.name}"?</DialogContentText></DialogContent>
        <DialogActions><Button onClick={() => setConfirmDelete(false)} disabled={isLoading}>Cancel</Button><Button onClick={handleDelete} color="error" variant="contained" disabled={isLoading}>{isLoading ? 'Deleting...' : 'Delete'}</Button></DialogActions>
      </Dialog>
    </>
  );
}
