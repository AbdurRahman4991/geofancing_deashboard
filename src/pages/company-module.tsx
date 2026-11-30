import { CONFIG } from 'src/config-global';

import { CompanyModuleView } from 'src/sections/company-module/view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <title>{`company-module - ${CONFIG.appName}`}</title>

      <CompanyModuleView />
    </>
  );
}
