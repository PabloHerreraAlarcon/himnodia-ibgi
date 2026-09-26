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

export function useDialogFocus(open:boolean,busy:boolean,onCancel:()=>void) {
  const dialogRef=useRef<HTMLElement|null>(null);
  const onCancelRef=useRef(onCancel);
  const busyRef=useRef(busy);
  useEffect(()=>{busyRef.current=busy;},[busy]);
  useEffect(()=>{onCancelRef.current=onCancel;},[onCancel]);

  useEffect(()=>{
    if(!open)return;
    const previousFocus=document.activeElement instanceof HTMLElement?document.activeElement:null;
    const dialog=dialogRef.current;
    const previousOverflow=document.body.style.overflow;
    const getFocusable=()=>dialog?[...dialog.querySelectorAll<HTMLElement>('button,textarea,input,select,a[href],[tabindex]')].filter(element=>element.tabIndex>=0&&!element.matches(':disabled')&&element.getClientRects().length>0):[];
    const focusFrame=window.requestAnimationFrame(()=>{
      const controls=getFocusable();
      const field=controls.find(element=>element.matches('input,textarea,select'));
      (field??controls.find(element=>element.hasAttribute('data-dialog-cancel'))??dialog)?.focus();
    });
    const handleKey=(event:KeyboardEvent)=>{
      if(event.key==='Escape'){event.preventDefault();if(!busyRef.current)onCancelRef.current();return;}
      if(event.key!=='Tab'||!dialog)return;
      const focusable=getFocusable();
      if(!focusable.length){event.preventDefault();dialog.focus();return;}
      const first=focusable[0],last=focusable[focusable.length-1];
      if(!focusable.includes(document.activeElement as HTMLElement)){event.preventDefault();(event.shiftKey?last:first).focus();}
      else if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
    };
    document.body.style.overflow='hidden';
    window.addEventListener('keydown',handleKey);
    return()=>{window.cancelAnimationFrame(focusFrame);document.body.style.overflow=previousOverflow;window.removeEventListener('keydown',handleKey);if(previousFocus?.isConnected)previousFocus.focus();};
  },[open]);
  return dialogRef;
}

export function ConfirmationDialog({open,title,description,confirmLabel,cancelLabel='Cancelar',tone='default',busy=false,confirmDisabled=false,children,onConfirm,onCancel}:ConfirmationDialogProps) {
  const dialogRef=useDialogFocus(open,busy,onCancel);

  if(!open)return null;
  return <div className="confirm-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget&&!busy)onCancel();}}>
    <section ref={dialogRef} tabIndex={-1} className={`confirm-dialog ${tone==='danger'?'danger':''}`} role="alertdialog" aria-modal="true" aria-busy={busy} aria-labelledby="confirm-dialog-title" aria-describedby="confirm-dialog-description">
      <span className="confirm-dialog-icon" aria-hidden="true">{tone==='danger'?<AlertTriangle size={22}/>:<CheckCircle2 size={22}/>}</span>
      <div className="confirm-dialog-copy"><p className="eyebrow">CONFIRMAR ACCIÓN</p><h2 id="confirm-dialog-title">{title}</h2><p id="confirm-dialog-description">{description}</p></div>
      {children&&<div className="confirm-dialog-content">{children}</div>}
      <footer><button data-dialog-cancel type="button" className="secondary" disabled={busy} onClick={onCancel}>{cancelLabel}</button><button data-dialog-primary type="button" className={tone==='danger'?'danger-button':'primary'} disabled={busy||confirmDisabled} onClick={onConfirm}>{busy?'Procesando…':confirmLabel}</button></footer>
    </section>
  </div>;
}
