import { AppLink as Link } from '../ui/app-link';
import { requireAuthUser } from '../auth/server';
import { Alert, Button } from '../../lib/ui-core';

export const dynamic = 'force-dynamic';

export default async function UpdatePasswordPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const user = await requireAuthUser('/actualizar-contrasena');
  const error = (await searchParams).error;
  return <main className="login-shell"><section className="login-card auth-card">
    <Link href="/" aria-label="IBGI, volver al inicio"><img className="login-ibgi" src="/brand/ibgi.svg" alt="IBGI"/></Link>
    <p className="eyebrow">CUENTA VERIFICADA</p><h1>Crear contraseña</h1>
    <p>Establece una contraseña para <strong>{user.email}</strong>.</p>
    {error&&<Alert className="auth-alert-box" tone="danger">Usa al menos 10 caracteres y confirma exactamente la misma contraseña.</Alert>}
    <form className="auth-form" action="/auth/update-password" method="post"><label><span>Nueva contraseña</span><input name="password" type="password" autoComplete="new-password" required minLength={10} maxLength={200}/></label><label><span>Confirmar contraseña</span><input name="confirmation" type="password" autoComplete="new-password" required minLength={10} maxLength={200}/></label><Button block className="auth-submit-btn" type="submit">Guardar contraseña</Button></form>
    <small>Recomendamos una frase larga y única que no utilices en otros servicios.</small>
  </section></main>;
}
