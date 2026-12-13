'use client';

import { useEffect } from 'react';

/** Marks the app as mounted so the static boot watchdog in layout.tsx stays quiet. */
export default function BootOK() {
  useEffect(() => {
    (window as unknown as { __RSM_MOUNTED?: boolean }).__RSM_MOUNTED = true;
    const el = document.getElementById('rsm-boot-error');
    if (el) el.style.display = 'none';
  }, []);
  return null;
}
