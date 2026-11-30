import { CONFIG } from 'src/config-global';

import { NatureOfEmploymentView } from 'src/sections/hris/nature-of-employment/view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <title>{`NatureOfEmploymentView - ${CONFIG.appName}`}</title>
      <NatureOfEmploymentView />
    </>
  );
}
