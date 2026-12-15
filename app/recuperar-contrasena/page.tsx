import { AppLink as Link } from '../ui/app-link';
import { Button } from '../../lib/ui-core';

export const dynamic = 'force-dynamic';

export default async function RecoverPage({ searchParams }: { searchParams: Promise<{ enviado?: string }> }) {
  const sent = (await searchParams).enviado === '1';
  return <main className="login-shell"><section className="login-card auth-card">
    <Link href="/" aria-label="IBGI, volver al inicio"><img className="login-ibgi" src="/brand/ibgi.svg" alt="IBGI"/></Link>
    <p className="eyebrow">ACCESO SEGURO</p><h1>Recuperar contraseña</h1>
    <p>{sent?'Si el correo está registrado, recibirás un enlace para establecer una contraseña nueva.':'Escribe tu correo y te enviaremos un enlace seguro.'}</p>
    {!sent&&<form className="auth-form" action="/auth/recover" method="post"><label><span>Correo electrónico</span><input name="email" type="email" autoComplete="email" inputMode="email" required maxLength={254}/></label><Button block className="auth-submit-btn" type="submit">Enviar enlace</Button></form>}
    <div className="auth-links single"><Link href="/login">← Volver a iniciar sesión</Link></div>
    <small>Por seguridad, no confirmamos públicamente si un correo pertenece a una cuenta.</small>
  </section></main>;
}
