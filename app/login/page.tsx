import { AppLink as Link } from '../ui/app-link';
import { getAuthUser, getSupabaseConfig, safeReturnPath } from '../auth/server';
import { Alert, Button } from '../../lib/ui-core';

export const dynamic = 'force-dynamic';

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; return_to?: string }> }) {
  const params = await searchParams;
  const user = await getAuthUser();
  const returnTo = safeReturnPath(params.return_to);
  const error = errorMessage(params.error);

  return <main className="login-shell"><section className="login-card auth-card">
    <Link href="/" aria-label="IBGI, volver al inicio"><img className="login-ibgi" src="/brand/ibgi.svg" alt="IBGI"/></Link>
    <p className="eyebrow">HIMNODIA IBGI</p>
    <h1>Iniciar sesión</h1>
    <p>Accede al repertorio y a los recursos privados de tu equipo de alabanza.</p>
    {user?<Button block className="auth-submit-btn" href={returnTo}>Continuar como {user.displayName}</Button>:<>
      {error&&<Alert className="auth-alert-box" tone="danger">{error}</Alert>}
      {!getSupabaseConfig()&&<Alert className="auth-alert-box" tone="warning">El acceso todavía no está conectado. Inténtalo nuevamente en unos minutos.</Alert>}
      <form className="auth-form" action="/auth/login" method="post">
        <input type="hidden" name="return_to" value={returnTo}/>
        <label><span>Correo electrónico</span><input name="email" type="email" autoComplete="email" inputMode="email" required maxLength={254}/></label>
        <label><span>Contraseña</span><input name="password" type="password" autoComplete="current-password" required maxLength={200}/></label>
        <Button block className="auth-submit-btn" type="submit">Iniciar sesión</Button>
      </form>
      <div className="auth-links"><Link href="/recuperar-contrasena">¿Olvidaste tu contraseña?</Link><Link href="/activar-cuenta">Activar una invitación</Link></div>
    </>}
    <small>La contraseña se gestiona de forma segura y nunca se almacena en Himnodia IBGI.</small>
  </section></main>;
}

function errorMessage(value?: string) {
  if (value === 'credenciales') return 'El correo o la contraseña no son correctos.';
  if (value === 'enlace') return 'El enlace ya no es válido. Solicita uno nuevo.';
  if (value === 'sesion') return 'Tu sesión venció. Inicia sesión nuevamente.';
  if (value === 'configuracion') return 'El acceso todavía no está disponible. Inténtalo nuevamente más tarde.';
  return '';
}
