import { CONFIG } from 'src/config-global';

import { MenuPermission } from 'src/sections/menu-permission/view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <title>{`menu-permission - ${CONFIG.appName}`}</title>

      <MenuPermission />
    </>
  );
}
