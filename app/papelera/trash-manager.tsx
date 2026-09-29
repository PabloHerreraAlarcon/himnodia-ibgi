'use client';

import { useEffect, useState } from 'react';
import { isJsonRecord, jsonString, readJsonRecord } from '../../lib/http-json';
import { AppLink as Link } from '../ui/app-link';
import { ConfirmationDialog } from '../ui/confirmation-dialog';

type TrashedSong = { id: string; title: string; authors: string[]; deletedAt: string | null };

export default function TrashManager() {
  const [songs, setSongs] = useState<TrashedSong[]>([]);
  const [canDelete, setCanDelete] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<TrashedSong | null>(null);
  const [deletePhrase, setDeletePhrase] = useState('');

  useEffect(() => {
    let cancelled = false;
    fetch('/api/trash', { headers: { Accept: 'application/json' } })
      .then(async response => {
        const data = await readJsonRecord(response);
        if (!response.ok) throw new Error(jsonString(data.error) || 'No pudimos abrir la papelera.');
        if (!cancelled) {
          setSongs(Array.isArray(data.songs) ? data.songs.filter(isTrashedSong) : []);
          setCanDelete(data.canDeletePermanently === true);
        }
      })
      .catch(reason => { if (!cancelled) setError(reason instanceof Error ? reason.message : 'No pudimos abrir la papelera.'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const restore = async (song: TrashedSong) => {
    setBusy(song.id); setError('');
    try {
      const response = await fetch(`/api/songs/${encodeURIComponent(song.id)}/trash`, { method: 'DELETE', headers: { Accept: 'application/json' } });
      const data = await readJsonRecord(response);
      if (!response.ok) throw new Error(jsonString(data.error) || 'No pudimos restaurar la canción.');
      setSongs(current => current.filter(item => item.id !== song.id));
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'No pudimos restaurar la canción.'); }
    finally { setBusy(null); }
  };

  const remove = async () => {
    if (!pendingDelete || deletePhrase !== 'BORRAR') return;
    const song = pendingDelete;
    setBusy(song.id); setError('');
    try {
      const response = await fetch(`/api/songs/${encodeURIComponent(song.id)}`, { method: 'DELETE', headers: { Accept: 'application/json', 'X-Confirm-Delete': deletePhrase } });
      const data = await readJsonRecord(response);
      if (!response.ok) throw new Error(jsonString(data.error) || 'No pudimos eliminar la canción.');
      setSongs(current => current.filter(item => item.id !== song.id));
      setPendingDelete(null); setDeletePhrase('');
    } catch (reason) {
      setPendingDelete(null); setDeletePhrase('');
      setError(reason instanceof Error ? reason.message : 'No pudimos eliminar la canción.');
    } finally { setBusy(null); }
  };

  return <div className="trash-shell lifecycle-shell">
    <header className="trash-header"><div><p className="eyebrow">GESTIÓN EDITORIAL</p><b>Papelera</b></div><Link href="/" className="secondary">← Volver a la biblioteca</Link></header>
    <section className="trash-content">
      <p className="eyebrow">ADMINISTRACIÓN DEL REPERTORIO</p><h1>Papelera</h1>
      <p>Las canciones enviadas aquí dejan de aparecer en la biblioteca. Puedes restaurarlas o eliminarlas definitivamente.</p>
      {error && <div className="form-alert" role="alert"><b>No pudimos completar la acción</b><span>{error}</span></div>}
      <div className="trash-card">{loading ? <p className="trash-empty">Cargando papelera…</p> : songs.length === 0 ? <div className="trash-empty"><b>La papelera está vacía</b><p>No hay canciones pendientes de restaurar o eliminar.</p></div> : songs.map(song => <article className="trash-row" key={song.id}>
        <span className="trash-icon">♲</span>
        <div><h2>{song.title}</h2><p>{song.authors.join(' · ') || '-'}</p><small>Enviado a la papelera {song.deletedAt ? new Intl.DateTimeFormat('es-CL', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(song.deletedAt)) : ''}</small></div>
        <div className="trash-actions"><button className="secondary" disabled={busy === song.id} onClick={() => restore(song)}>Restaurar</button>{canDelete && <button className="danger-button" disabled={busy === song.id} onClick={() => { setPendingDelete(song); setDeletePhrase(''); }}>Eliminar definitivamente</button>}</div>
      </article>)}</div>
      <p className="trash-note">Eliminar definitivamente retira la ficha. Los archivos cargados se conservan temporalmente hasta su eliminación segura; esto no constituye un respaldo de la ficha. Google Drive no se modifica.</p>
    </section>
    <ConfirmationDialog open={pendingDelete !== null} title={`Eliminar definitivamente “${pendingDelete?.title ?? ''}”`} description="Esta acción no se puede deshacer. Se eliminarán los datos de la canción. Los archivos cargados se conservarán temporalmente, pendientes de eliminación segura. Los archivos de Google Drive no serán modificados." confirmLabel="Eliminar definitivamente" tone="danger" busy={busy !== null} confirmDisabled={deletePhrase !== 'BORRAR'} onCancel={() => { setPendingDelete(null); setDeletePhrase(''); }} onConfirm={() => void remove()}><DeletePhraseField value={deletePhrase} onChange={setDeletePhrase}/></ConfirmationDialog>
  </div>;
}

function isTrashedSong(value: unknown): value is TrashedSong { return isJsonRecord(value) && typeof value.id === 'string' && typeof value.title === 'string' && Array.isArray(value.authors) && value.authors.every(author => typeof author === 'string') && (typeof value.deletedAt === 'string' || value.deletedAt === null); }
function DeletePhraseField({ value, onChange }: { value: string; onChange: (value: string) => void }) { return <label className="repertoire-confirm-field"><span>Escribe BORRAR para confirmar</span><input value={value} autoComplete="off" spellCheck={false} onChange={event => onChange(event.target.value)} placeholder="BORRAR"/></label>; }
