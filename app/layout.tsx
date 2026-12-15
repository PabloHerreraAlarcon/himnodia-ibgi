import type { Metadata } from 'next';
import { Geist, Lora } from 'next/font/google';
import './globals.css';
import './styles/tokens.css';
import './styles/himnodia-palette.css';
import './styles/shell-menu.css';
import './styles/catalog.css';
import './styles/modals.css';
import './styles/repertoire.css';
import './styles/admin-stats.css';
import './styles/forms-workflow.css';
import './styles/auth.css';
import { RecoveryBridge } from './auth/recovery-bridge';
import { HimnodiaUiProvider } from './ui/himnodia-ui-provider';
const geist=Geist({variable:'--font-sans',subsets:['latin']}); const lora=Lora({variable:'--font-serif',subsets:['latin']});
export const metadata:Metadata={
  metadataBase:new URL(process.env.NEXT_PUBLIC_SITE_URL??'http://localhost:3000'),
  title:'Himnodia IBGI · Repertorio congregacional',
  description:'Biblioteca de himnos, partituras y recursos para la adoración congregacional.',
  openGraph:{title:'Himnodia IBGI',description:'Repertorio congregacional',images:['/og.png']},
  twitter:{card:'summary_large_image',title:'Himnodia IBGI',description:'Repertorio congregacional',images:['/og.png']},
};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>){
  return (
    <html lang="es">
      <head>
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script src="/catalog-split-init.js" />
      </head>
      <body className={`${geist.variable} ${lora.variable}`}>
        <HimnodiaUiProvider>
          <RecoveryBridge />
          {children}
        </HimnodiaUiProvider>
      </body>
    </html>
  );
}
