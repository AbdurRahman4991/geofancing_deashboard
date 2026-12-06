import { useCallback, useEffect, useState } from 'react';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import MenuItem, { menuItemClasses } from '@mui/material/MenuItem';
import MenuList from '@mui/material/MenuList';
import Popover from '@mui/material/Popover';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import Typography from '@mui/material/Typography';
import { useRouter } from 'src/routes/hooks';
import { Iconify } from 'src/components/iconify';
import { toast } from 'react-toastify';
import {
  useCancelTourPlanMutation,
  useSubmitTourPlanMutation,
  type TourPlan,
  type TourPlanStatus,
} from '../../../redux/service/tourPlanService';

function getStatusColor(status: TourPlanStatus): 'success' | 'warning' | 'error' | 'default' {
  if (status === 'approved') return 'success';
  if (status === 'pending') return 'warning';
  if (status === 'rejected' || status === 'cancelled') return 'error';
  return 'default';
}

export function UserTableRow({ row }: { row: TourPlan }) {
  const [openPopover, setOpenPopover] = useState<HTMLButtonElement | null>(null);
  const [currentStatus, setCurrentStatus] = useState<TourPlanStatus>(row.status);
  const [submitTourPlan, { isLoading: submitting }] = useSubmitTourPlanMutation();
  const [cancelTourPlan, { isLoading: cancelling }] = useCancelTourPlanMutation();
  const router = useRouter();
  const updatingStatus = submitting || cancelling;
  useEffect(() => setCurrentStatus(row.status), [row.status]);

  const handleOpenPopover = useCallback((event: React.MouseEvent<HTMLButtonElement>) => {
    setOpenPopover(event.currentTarget);
  }, []);
  const handleClosePopover = useCallback(() => setOpenPopover(null), []);
  const handleEdit = () => {
    handleClosePopover();
    router.push(`/edit/tour-plan/${row.id}`);
  };
  const performStatusChange = async (status: TourPlanStatus): Promise<boolean> => {
    try {
      let response: { message?: string };
      if (status === 'pending') response = await submitTourPlan(row.id).unwrap();
      else if (status === 'cancelled') response = await cancelTourPlan(row.id).unwrap();
      else return false;
      setCurrentStatus(status);
      toast.success(response.message || 'Tour plan status updated');
      return true;
    } catch (error: any) {
      const workflowError = error?.data?.errors?.workflow;
      const hasWorkflowError = Array.isArray(workflowError)
        ? workflowError.some((message) => String(message).toLowerCase().includes('no active approval workflow'))
        : String(workflowError ?? '').toLowerCase().includes('no active approval workflow');

      toast.error(
        hasWorkflowError
          ? 'No active approval workflow is configured for this company. Ask an administrator to create or activate a Tour Plan approval workflow, then submit again.'
          : error?.data?.message || 'Failed to update tour plan status'
      );
      return false;
    }
  };

  return (
    <>
      <TableRow hover>
        <TableCell><Typography variant="subtitle2">{row.employee?.name ?? `User #${row.user_id}`}</Typography></TableCell>
        <TableCell>{row.plan_date}</TableCell>
        <TableCell>{row.stops?.length ?? 0}</TableCell>
        <TableCell>{row.notes || '-'}</TableCell>
        <TableCell><Chip size="small" label={currentStatus} color={getStatusColor(currentStatus)} /></TableCell>
        <TableCell align="right">
          {(row.status === 'draft' || row.status === 'rejected') && (
            <Button size="small" variant="contained" disabled={updatingStatus} onClick={() => void performStatusChange('pending')}>
              {submitting ? 'Submitting…' : 'Submit for approval'}
            </Button>
          )}
          {(row.status === 'draft' || row.status === 'rejected' || row.status === 'pending') && (
            <Button size="small" disabled={updatingStatus} onClick={() => void performStatusChange('cancelled')}>
              {cancelling ? 'Cancelling…' : 'Cancel'}
            </Button>
          )}
          {(row.status === 'draft' || row.status === 'rejected') && (
            <IconButton aria-label={`Actions for tour plan ${row.id}`} onClick={handleOpenPopover}>
              <Iconify icon="eva:more-vertical-fill" />
            </IconButton>
          )}
        </TableCell>
      </TableRow>
      <Popover
        open={Boolean(openPopover)}
        anchorEl={openPopover}
        onClose={handleClosePopover}
        anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <MenuList disablePadding sx={{ p: 0.5, width: 140, display: 'flex', flexDirection: 'column', [`& .${menuItemClasses.root}`]: { px: 1, gap: 2, borderRadius: 0.75 } }}>
          {(row.status === 'draft' || row.status === 'rejected') && (
            <MenuItem onClick={handleEdit}>
              <Iconify icon="solar:pen-bold" />
              Edit
            </MenuItem>
          )}
        </MenuList>
      </Popover>
    </>
  );
}
