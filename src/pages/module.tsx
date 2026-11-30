import { CONFIG } from 'src/config-global';

import { ModuleView } from 'src/sections/module/view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <title>{`module - ${CONFIG.appName}`}</title>

      <ModuleView />
    </>
  );
}
