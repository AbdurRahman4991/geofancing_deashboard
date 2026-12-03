import Tooltip from '@mui/material/Tooltip';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import OutlinedInput from '@mui/material/OutlinedInput';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Box from '@mui/material/Box';
import type { SelectChangeEvent } from '@mui/material/Select';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

type UserTableToolbarProps = {
  numSelected: number;
  filterName: string;
  onFilterName: (event: React.ChangeEvent<HTMLInputElement>) => void;
  moduleId: string;
  modules: Array<{ id: number; name: string }>;
  onFilterModule: (event: SelectChangeEvent) => void;
};

export function UserTableToolbar({ numSelected, filterName, onFilterName, moduleId, modules, onFilterModule }: UserTableToolbarProps) {
  return (
    <Toolbar
      sx={{
        height: 96,
        display: 'flex',
        justifyContent: 'space-between',
        p: (theme) => theme.spacing(0, 1, 0, 3),
        ...(numSelected > 0 && {
          color: 'primary.main',
          bgcolor: 'primary.lighter',
        }),
      }}
    >
      {numSelected > 0 ? (
        <Typography component="div" variant="subtitle1">
          {numSelected} selected
        </Typography>
      ) : (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%', flexWrap: 'wrap' }}>
          <OutlinedInput
            value={filterName}
            onChange={onFilterName}
            placeholder="Search menus..."
            startAdornment={<InputAdornment position="start"><Iconify width={20} icon="eva:search-fill" sx={{ color: 'text.disabled' }} /></InputAdornment>}
            sx={{ flex: '1 1 280px', maxWidth: 420 }}
          />
          <TextField select size="small" label="Module" value={moduleId} onChange={onFilterModule} sx={{ flex: '0 1 240px', minWidth: 200 }}>
            <MenuItem value="">All modules</MenuItem>
            {modules.map((module) => <MenuItem key={module.id} value={String(module.id)}>{module.name}</MenuItem>)}
          </TextField>
        </Box>
      )}

      {numSelected > 0 ? (
        <Tooltip title="Delete">
          <IconButton>
            <Iconify icon="solar:trash-bin-trash-bold" />
          </IconButton>
        </Tooltip>
      ) : (
        <Tooltip title="Filter list">
          <IconButton>
            <Iconify icon="ic:round-filter-list" />
          </IconButton>
        </Tooltip>
      )}
    </Toolbar>
  );
}
