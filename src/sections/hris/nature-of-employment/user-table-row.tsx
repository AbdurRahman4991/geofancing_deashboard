import { useState } from 'react';
import { toast } from 'react-toastify';
import Chip from '@mui/material/Chip';
import Checkbox from '@mui/material/Checkbox';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import Typography from '@mui/material/Typography';
import Popover from '@mui/material/Popover';
import IconButton from '@mui/material/IconButton';
import MenuList from '@mui/material/MenuList';
import MenuItem, { menuItemClasses } from '@mui/material/MenuItem';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';

import { useRouter } from 'src/routes/hooks';
import { Iconify } from 'src/components/iconify';
import type { NatureOfEmployment } from '../../../../redux/service/natureOfEmploymentService';
import { useDeleteNatureOfEmploymentMutation } from '../../../../redux/service/natureOfEmploymentService';

type NatureOfEmploymentTableRowProps = { row: NatureOfEmployment; selected: boolean; onSelectRow: () => void };

export function UserTableRow({ row, selected, onSelectRow }: NatureOfEmploymentTableRowProps) {
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteNatureOfEmployment, { isLoading }] = useDeleteNatureOfEmploymentMutation();
  const router = useRouter();
  const active = row.status.toLowerCase() === 'active';

  const handleDelete = async () => {
    try {
      await deleteNatureOfEmployment(row.id).unwrap();
      toast.success('Nature of Employment deleted successfully');
      setConfirmDelete(false);
    } catch (error: any) {
      toast.error(error?.data?.message || 'Failed to delete nature of employment');
    }
  };

  return (
    <>
    <TableRow hover selected={selected}>
      <TableCell padding="checkbox"><Checkbox checked={selected} onChange={onSelectRow} /></TableCell>
      <TableCell><Typography variant="subtitle2">{row.name}</Typography></TableCell>
      <TableCell>{row.company?.company_name || '—'}</TableCell>
      <TableCell>{row.description || '—'}</TableCell>
      <TableCell><Chip size="small" label={row.status} color={active ? 'success' : 'default'} /></TableCell>
      <TableCell>{row.created_at ? new Date(row.created_at).toLocaleDateString() : '—'}</TableCell>
      <TableCell align="right"><IconButton aria-label={`Actions for ${row.name}`} onClick={(event) => setAnchor(event.currentTarget)}><Iconify icon="eva:more-vertical-fill" /></IconButton></TableCell>
    </TableRow>
    <Popover open={Boolean(anchor)} anchorEl={anchor} onClose={() => setAnchor(null)} anchorOrigin={{ vertical: 'top', horizontal: 'left' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}>
      <MenuList disablePadding sx={{ p: 0.5, width: 140, display: 'flex', flexDirection: 'column', [`& .${menuItemClasses.root}`]: { px: 1, gap: 2, borderRadius: 0.75 } }}>
        <MenuItem onClick={() => { setAnchor(null); router.push(`/nature-of-employment/edit-nature-of-employment/${row.id}`); }}><Iconify icon="solar:pen-bold" />Edit</MenuItem>
        <MenuItem onClick={() => { setAnchor(null); setConfirmDelete(true); }} sx={{ color: 'error.main' }}><Iconify icon="solar:trash-bin-trash-bold" />Delete</MenuItem>
      </MenuList>
    </Popover>
    <Dialog open={confirmDelete} onClose={() => !isLoading && setConfirmDelete(false)}>
      <DialogTitle>Delete nature of employment?</DialogTitle>
      <DialogContent><DialogContentText>Are you sure you want to delete “{row.name}”?</DialogContentText></DialogContent>
      <DialogActions>
        <Button onClick={() => setConfirmDelete(false)} disabled={isLoading}>Cancel</Button>
        <Button onClick={handleDelete} color="error" variant="contained" disabled={isLoading}>{isLoading ? 'Deleting...' : 'Delete'}</Button>
      </DialogActions>
    </Dialog>
    </>
  );
}
