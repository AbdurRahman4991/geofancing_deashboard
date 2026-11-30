import { CONFIG } from 'src/config-global';

import { DesignaitionView } from 'src/sections/designation/view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <title>{`Designaition - ${CONFIG.appName}`}</title>
      <DesignaitionView />
    </>
  );
}
