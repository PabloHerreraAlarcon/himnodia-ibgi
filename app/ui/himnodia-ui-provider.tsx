'use client';

import type { ReactNode } from 'react';
import { UiProvider } from '../../lib/ui-core';
import { AppLink } from './app-link';

export function HimnodiaUiProvider({ children }: { children: ReactNode }) {
  return (
    <UiProvider
      link={AppLink}
      locale="es-CL"
      currency="CLP"
      timeZone="America/Santiago"
    >
      {children}
    </UiProvider>
  );
}
