'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';

type ConfirmationDialogProps = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: 'default' | 'danger';
  busy?: boolean;
  confirmDisabled?: boolean;
  children?: ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmationDialog({open,title,description,confirmLabel,cancelLabel='Cancelar',tone='default',busy=false,confirmDisabled=false,children,onConfirm,onCancel}:ConfirmationDialogProps) {
  const dialogRef=useRef<HTMLElement|null>(null);
  const onCancelRef=useRef(onCancel);
  useEffect(()=>{onCancelRef.current=onCancel;},[onCancel]);

  useEffect(()=>{
    if(!open)return;
    const previousFocus=document.activeElement instanceof HTMLElement?document.activeElement:null;
    const dialog=dialogRef.current;
    window.requestAnimationFrame(()=>dialog?.querySelector<HTMLElement>('input:not([disabled]), textarea:not([disabled]), [data-dialog-primary]')?.focus());
    const handleKey=(event:KeyboardEvent)=>{
      if(event.key==='Escape'&&!busy){event.preventDefault();onCancelRef.current();return;}
      if(event.key!=='Tab'||!dialog)return;
      const focusable=[...dialog.querySelectorAll<HTMLElement>('button:not([disabled]),textarea,input,[href],[tabindex]:not([tabindex="-1"])')];
      if(!focusable.length)return;
      const first=focusable[0],last=focusable[focusable.length-1];
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
    };
    document.body.style.overflow='hidden';
    window.addEventListener('keydown',handleKey);
    return()=>{document.body.style.overflow='';window.removeEventListener('keydown',handleKey);previousFocus?.focus();};
  },[busy,open]);

  if(!open)return null;
  return <div className="confirm-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget&&!busy)onCancel();}}>
    <section ref={dialogRef} className={`confirm-dialog ${tone==='danger'?'danger':''}`} role="alertdialog" aria-modal="true" aria-labelledby="confirm-dialog-title" aria-describedby="confirm-dialog-description">
      <span className="confirm-dialog-icon" aria-hidden="true">{tone==='danger'?<AlertTriangle size={22}/>:<CheckCircle2 size={22}/>}</span>
      <div className="confirm-dialog-copy"><p className="eyebrow">CONFIRMAR ACCIÓN</p><h2 id="confirm-dialog-title">{title}</h2><p id="confirm-dialog-description">{description}</p></div>
      {children&&<div className="confirm-dialog-content">{children}</div>}
      <footer><button type="button" className="secondary" disabled={busy} onClick={onCancel}>{cancelLabel}</button><button data-dialog-primary type="button" className={tone==='danger'?'danger-button':'primary'} disabled={busy||confirmDisabled} onClick={onConfirm}>{busy?'Procesando…':confirmLabel}</button></footer>
    </section>
  </div>;
}
