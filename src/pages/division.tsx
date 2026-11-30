import { CONFIG } from 'src/config-global';

import { DivisionView } from 'src/sections/hris/division/view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <title>{`Division - ${CONFIG.appName}`}</title>
      <DivisionView />
    </>
  );
}
