'use client';

import { useEffect } from 'react';

export function RecoveryBridge() {
  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, '');
    if (!hash) return;

    const params = new URLSearchParams(hash);
    if (params.get('type') !== 'recovery') return;

    const accessToken = params.get('access_token');
    const refreshToken = params.get('refresh_token');
    if (!accessToken || !refreshToken) {
      window.location.replace('/login?error=enlace');
      return;
    }

    void fetch('/auth/recovery-session', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ access_token: accessToken, refresh_token: refreshToken }),
    })
      .then(response => {
        if (!response.ok) throw new Error('recovery-session');
        window.location.replace('/actualizar-contrasena');
      })
      .catch(() => window.location.replace('/login?error=enlace'));
  }, []);

  return null;
}
