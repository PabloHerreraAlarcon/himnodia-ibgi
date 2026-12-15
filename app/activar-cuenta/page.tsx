import { AppLink as Link } from '../ui/app-link';
import { Alert, Button } from '../../lib/ui-core';

export const dynamic = 'force-dynamic';

export default async function ActivatePage({ searchParams }: { searchParams: Promise<{ enviado?: string; error?: string }> }) {
  const params = await searchParams;
  const sent = params.enviado === '1';
  return <main className="login-shell"><section className="login-card auth-card">
    <Link href="/" aria-label="IBGI, volver al inicio"><img className="login-ibgi" src="/brand/ibgi.svg" alt="IBGI"/></Link>
    <p className="eyebrow">PRIMER ACCESO</p><h1>Activar invitación</h1>
    <p>{sent?'Si tu correo tiene acceso autorizado, recibirás un enlace para verificarlo y crear tu contraseña.':'Usa el mismo correo que el administrador registró en Himnodia IBGI.'}</p>
    {params.error==='configuracion'&&<Alert className="auth-alert-box" tone="danger">La activación todavía no está disponible. Inténtalo nuevamente más tarde.</Alert>}
    {params.error==='envio'&&<Alert className="auth-alert-box" tone="danger">No pudimos enviar el enlace. Espera unos minutos y vuelve a intentarlo.</Alert>}
    {!sent&&<form className="auth-form" action="/auth/activate" method="post"><label><span>Correo electrónico</span><input name="email" type="email" autoComplete="email" inputMode="email" required maxLength={254}/></label><Button block className="auth-submit-btn" type="submit">Enviar enlace de activación</Button></form>}
    <div className="auth-links single"><Link href="/login">← Volver a iniciar sesión</Link></div>
    <small>Solo los correos autorizados por un administrador pueden activar acceso privado.</small>
  </section></main>;
}
