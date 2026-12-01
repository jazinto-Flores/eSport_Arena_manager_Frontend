import { useState } from 'react';
import { api } from '../services/arena';
import { useColeccion } from '../services/useColeccion';
import { EstadoCarga } from './EstadoCarga';

async function miniatura(file) {
  if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024) {
    throw new Error('Elige una imagen JPEG, PNG o WebP de hasta 8 MB.');
  }
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const side = Math.min(image.naturalWidth, image.naturalHeight);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 192;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#242635';
    ctx.fillRect(0, 0, 192, 192);
    ctx.drawImage(image, (image.naturalWidth-side)/2, (image.naturalHeight-side)/2,
      side, side, 0, 0, 192, 192);
    return canvas.toDataURL('image/jpeg', 0.85);
  } finally { URL.revokeObjectURL(url); }
}

function EditorPerfil({ perfil }) {
  const [apodo, setApodo] = useState(perfil.apodo ?? '');
  const [avatar, setAvatar] = useState(perfil.avatar ?? '');
  const [fotoEditada, setFotoEditada] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  async function elegir(file) {
    if (!file) return;
    setBusy(true); setError(''); setNotice('');
    try { setAvatar(await miniatura(file)); setFotoEditada(true); }
    catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }
  async function guardar(e) {
    e.preventDefault(); setBusy(true); setError(''); setNotice('');
    try {
      const actualizado = await api.guardarPerfil({ apodo, avatar: fotoEditada ? avatar : null });
      setApodo(actualizado.apodo); setAvatar(actualizado.avatar ?? ''); setFotoEditada(false);
      setNotice('Perfil guardado.');
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }
  return <form onSubmit={guardar}>
    {perfil.sancionado && <p className="alert alert-warning">Tienes una sanción activa. No puedes crear equipos ni inscribirte en torneos.</p>}
    <fieldset disabled={busy}>
      <label className="form-label d-block">Mi apodo
        <input className="form-control" required minLength={3} maxLength={20} value={apodo}
          onChange={e=>setApodo(e.target.value)} />
      </label>
      <p>Comparte este apodo para que puedan añadirte a un equipo.</p>
      {avatar && <img src={avatar} alt="Mi foto de perfil" width="72" height="72" className="rounded-circle mb-2" />}
      <label className="form-label d-block">Foto de perfil
        <input type="file" className="form-control" accept="image/jpeg,image/png,image/webp"
          onChange={e=>{const file=e.target.files[0]; e.target.value=''; void elegir(file);}} />
      </label>
      {avatar && <button type="button" className="btn btn-outline-light me-2" onClick={()=>{setAvatar(''); setFotoEditada(true); setNotice('');}}>Quitar foto</button>}
      <button className="btn btn-primario">Guardar perfil</button>
    </fieldset>
    {error && <p role="alert" className="alert alert-danger mt-3">{error}</p>}
    {notice && <p role="status" className="mt-3">{notice}</p>}
  </form>;
}

export function PerfilJugador({ session }) {
  const datos = useColeccion(api.perfil);
  return <>
    <section className="container my-4">
      <div className="p-4 bg-superficie rounded border border-secondary">
        <h2>Mi perfil</h2>
        <p>{session.nombre} · {session.email} · {session.rol}</p>
        {datos.items ? <EditorPerfil perfil={datos.items}/> : <EstadoCarga {...datos}/>}
      </div>
    </section>
    {session.rol === 'ADMIN' && <ConsultaSanciones/>}
  </>;
}
function ConsultaSanciones() {
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function search(event) {
    event.preventDefault();
    const apodo = new FormData(event.currentTarget).get('apodo').trim();
    setResult(null);
    setError('');
    if (!/^[^\s]{3,20}$/.test(apodo)) {
      setError('Ingresa un apodo de 3 a 20 caracteres sin espacios.');
      return;
    }
    setBusy(true);
    try {
      setResult(await api.jugador(apodo));
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="container my-4">
      <div className="p-4 bg-superficie rounded border border-secondary">
        <h2 className="text-acento">Consultar sanciones</h2>

        <form onSubmit={search}>
          <label className="form-label d-block">Apodo para consultar sanciones
            <input name="apodo" className="form-control" required maxLength={20} disabled={busy} />
          </label>
          <button type="submit" className="btn btn-primario" disabled={busy}>Consultar sanción</button>
        </form>
        {error && <p role="alert" className="alert alert-danger mt-3">{error}</p>}
        {result && <p role="status" className="mt-3 mb-0">{result.apodo} · {
          result.sancionado ? 'Sanción disciplinaria activa' : 'Sin sanción activa'
        }</p>}
      </div>
    </section>
  );
}
