import type { Breakpoint } from '@mui/material/styles';
import { useEffect, useMemo, useState } from 'react';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';

import { merge } from 'es-toolkit';
import { useBoolean } from 'minimal-shared/hooks';
import { GITHUB_TAGS_URL } from '../../../redux/api/baseApi';

import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import { Icon } from '@iconify/react';
import { useColorScheme, useTheme } from '@mui/material/styles';

import { _langs, _notifications } from 'src/_mock';

import { NavMobile, NavDesktop } from './nav';
import { layoutClasses } from '../core/classes';
import { _account } from '../nav-config-account';
import { dashboardLayoutVars } from './css-vars';
import { buildNavData } from '../nav-config-dashboard';
import { useGetMenusQuery } from '../../../redux/service/menuSlice';
import { MainSection } from '../core/main-section';
import { Searchbar } from '../components/searchbar';
import { _workspaces } from '../nav-config-workspace';
import { MenuButton } from '../components/menu-button';
import { HeaderSection } from '../core/header-section';
import { LayoutSection } from '../core/layout-section';
import { AccountPopover } from '../components/account-popover';
import { LanguagePopover } from '../components/language-popover';
import { NotificationsPopover } from '../components/notifications-popover';

import type { MainSectionProps } from '../core/main-section';
import type { HeaderSectionProps } from '../core/header-section';
import type { LayoutSectionProps } from '../core/layout-section';

// ----------------------------------------------------------------------

type LayoutBaseProps = Pick<LayoutSectionProps, 'sx' | 'children' | 'cssVars'>;

export type DashboardLayoutProps = LayoutBaseProps & {
  layoutQuery?: Breakpoint;
  slotProps?: {
    header?: HeaderSectionProps;
    main?: MainSectionProps;
  };
};

export function DashboardLayout({
  sx,
  cssVars,
  children,
  slotProps,
  layoutQuery = 'lg',
}: DashboardLayoutProps) {
  const theme = useTheme();
  const { mode, setMode } = useColorScheme();

  const { value: open, onFalse: onClose, onTrue: onOpen } = useBoolean();
  const [gitTags, setGitTags] = useState<string[]>([]);
  const [selectedTag, setSelectedTag] = useState('');
  const [tagLoading, setTagLoading] = useState(true);
  const [tagLoadFailed, setTagLoadFailed] = useState(false);
  const { data: menusResponse } = useGetMenusQuery({ page: 1, per_page: 1000 });
  const navData = useMemo(() => buildNavData(menusResponse?.data.data ?? []), [menusResponse]);

  useEffect(() => {
    const controller = new AbortController();

    fetch(GITHUB_TAGS_URL, {
      signal: controller.signal,
      headers: { Accept: 'application/vnd.github+json' },
    })
      .then((response) => {
        if (!response.ok) throw new Error('Could not load Git tags');
        return response.json();
      })
      .then((tags: { name: string }[]) => {
        const names = tags.map((tag) => tag.name);
        setGitTags(names);
        setSelectedTag((current) => current || names[0] || '');
        setTagLoading(false);
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name !== 'AbortError') {
          console.error('Failed to load GitHub tags:', error);
          setTagLoadFailed(true);
          setTagLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  const renderHeader = () => {
    const headerSlotProps: HeaderSectionProps['slotProps'] = {
      container: {
        maxWidth: false,
      },
    };

    const headerSlots: HeaderSectionProps['slots'] = {
      topArea: (
        <Alert severity="info" sx={{ display: 'none', borderRadius: 0 }}>
          This is an info Alert.
        </Alert>
      ),
      leftArea: (
        <>
          {/** @slot Nav mobile */}
          <MenuButton
            onClick={onOpen}
            sx={{ mr: 1, ml: -1, [theme.breakpoints.up(layoutQuery)]: { display: 'none' } }}
          />
          <NavMobile data={navData} open={open} onClose={onClose} workspaces={_workspaces} />
        </>
      ),
      rightArea: (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0, sm: 0.75 } }}>
          {/** @slot Searchbar */}
          <Searchbar />

          <Tooltip title={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
            <IconButton
              aria-label={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              onClick={() => setMode(mode === 'dark' ? 'light' : 'dark')}
              color="inherit"
            >
              <Icon icon={mode === 'dark' ? 'solar:sun-bold' : 'solar:moon-bold'} width={22} />
            </IconButton>
          </Tooltip>

          <FormControl size="small" sx={{ minWidth: 130 }}>
            <InputLabel id="git-version-label">Version</InputLabel>
            <Select<string>
              labelId="git-version-label"
              value={selectedTag}
              label="Version"
              onChange={(event) => setSelectedTag(event.target.value)}
              displayEmpty
            >
              {gitTags.length === 0 ? (
                <MenuItem value="" disabled>
                  {tagLoading
                    ? 'Loading versions...'
                    : tagLoadFailed
                      ? 'Could not load versions'
                      : 'No GitHub tags found'}
                </MenuItem>
              ) : (
                gitTags.map((tag) => <MenuItem key={tag} value={tag}>{tag}</MenuItem>)
              )}
            </Select>
          </FormControl>

          {/** @slot Language popover */}
          <LanguagePopover data={_langs} />

          {/** @slot Notifications popover */}
          <NotificationsPopover data={_notifications} />

          {/** @slot Account drawer */}
          <AccountPopover data={_account} />
        </Box>
      ),
    };

    return (
      <HeaderSection
        disableElevation
        layoutQuery={layoutQuery}
        {...slotProps?.header}
        slots={{ ...headerSlots, ...slotProps?.header?.slots }}
        slotProps={merge(headerSlotProps, slotProps?.header?.slotProps ?? {})}
        sx={slotProps?.header?.sx}
      />
    );
  };

  const renderFooter = () => null;

  const renderMain = () => <MainSection {...slotProps?.main}>{children}</MainSection>;

  return (
    <LayoutSection
      /** **************************************
       * @Header
       *************************************** */
      headerSection={renderHeader()}
      /** **************************************
       * @Sidebar
       *************************************** */
      sidebarSection={
        <NavDesktop data={navData} layoutQuery={layoutQuery} workspaces={_workspaces} />
      }
      /** **************************************
       * @Footer
       *************************************** */
      footerSection={renderFooter()}
      /** **************************************
       * @Styles
       *************************************** */
      cssVars={{ ...dashboardLayoutVars(theme), ...cssVars }}
      sx={[
        {
          [`& .${layoutClasses.sidebarContainer}`]: {
            [theme.breakpoints.up(layoutQuery)]: {
              pl: 'var(--layout-nav-vertical-width)',
              transition: theme.transitions.create(['padding-left'], {
                easing: 'var(--layout-transition-easing)',
                duration: 'var(--layout-transition-duration)',
              }),
            },
          },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {renderMain()}
    </LayoutSection>
  );
}
