import { loadEnv } from 'vite';

const env = loadEnv('production', process.cwd(), 'NEXT_PUBLIC_');
const required = ['NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'NEXT_PUBLIC_SITE_URL'];
const missing = required.filter(key => !(process.env[key] || env[key])?.trim());
if (missing.length) throw new Error(`Publicación bloqueada: falta configurar ${missing.join(', ')}. No se muestran valores de credenciales.`);
for (const key of ['NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SITE_URL']) {
  if (new URL(process.env[key] || env[key]).protocol !== 'https:') throw new Error(`Publicación bloqueada: ${key} debe usar HTTPS.`);
}
console.log('Configuración de acceso y origen presente. Verificar /login en la versión compilada antes de desplegar.');
