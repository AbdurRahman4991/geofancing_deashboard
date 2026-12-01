import { CONFIG } from 'src/config-global';

import { NatureOfEmploymentView } from 'src/sections/hris/nature-of-employment/view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <title>{`Nature of Employment - ${CONFIG.appName}`}</title>
      <NatureOfEmploymentView />
    </>
  );
}
