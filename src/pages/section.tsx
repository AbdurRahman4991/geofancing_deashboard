import { CONFIG } from 'src/config-global';

import { SectionView } from 'src/sections/hris/section/view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <title>{`Section - ${CONFIG.appName}`}</title>
      <SectionView />
    </>
  );
}
