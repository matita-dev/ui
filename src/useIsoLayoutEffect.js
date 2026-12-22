import React from 'react';
/* There is no layout to measure on the server, and React 18 warns about useLayoutEffect there. In the browser this is useLayoutEffect. */
export const useIsoLayoutEffect=typeof window!=='undefined'?React.useLayoutEffect:React.useEffect;
