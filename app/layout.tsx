import type { Metadata } from 'next';
import { Geist, Lora } from 'next/font/google';
import './globals.css';
import { RecoveryBridge } from './auth/recovery-bridge';
const geist=Geist({variable:'--font-sans',subsets:['latin']}); const lora=Lora({variable:'--font-serif',subsets:['latin']});
export const metadata:Metadata={
  metadataBase:new URL(process.env.NEXT_PUBLIC_SITE_URL??'http://localhost:3000'),
  title:'Himnodia IBGI · Repertorio congregacional',
  description:'Biblioteca de himnos, partituras y recursos para la adoración congregacional.',
  openGraph:{title:'Himnodia IBGI',description:'Repertorio congregacional',images:['/og.png']},
  twitter:{card:'summary_large_image',title:'Himnodia IBGI',description:'Repertorio congregacional',images:['/og.png']},
};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>){return <html lang="es"><body className={`${geist.variable} ${lora.variable}`}><RecoveryBridge />{children}</body></html>}
