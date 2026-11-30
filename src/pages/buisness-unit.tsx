import { CONFIG } from 'src/config-global';

import { BuisnessUnitView } from 'src/sections/hris/buisness-unit/view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <title>{`Buisness-unit - ${CONFIG.appName}`}</title>
      <BuisnessUnitView />
    </>
  );
}
