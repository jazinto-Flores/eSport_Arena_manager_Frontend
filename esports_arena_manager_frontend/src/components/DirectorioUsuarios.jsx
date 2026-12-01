import { useState } from 'react';
import { api } from '../services/arena';
import { useColeccion } from '../services/useColeccion';
import { EstadoCarga } from './EstadoCarga';

export function DirectorioUsuarios() {
  const datos = useColeccion(api.usuarios);
  const [busqueda, setBusqueda] = useState('');
  const [aviso, setAviso] = useState('');
  const consulta = busqueda.trim().toLocaleLowerCase('es');
  const visibles = datos.items?.filter(({ nombre, apodo }) =>
    [nombre, apodo].some(valor => valor?.toLocaleLowerCase('es').includes(consulta)));

  async function copiar(apodo) {
    try {
      await navigator.clipboard.writeText(apodo);
      setAviso('Apodo copiado: ' + apodo);
    } catch {
      setAviso('Selecciona el apodo en la tabla y cópialo manualmente.');
    }
  }

  return <section className="container my-4">
    <h2 className="text-acento">Directorio de usuarios</h2>
    <p>Copia el apodo de un jugador para añadirlo como integrante en Equipos.</p>
    <label className="form-label d-block">Buscar por nombre o apodo
      <input type="search" className="form-control" value={busqueda}
        onChange={e => { setBusqueda(e.target.value); setAviso(''); }} />
    </label>
    {aviso && <p role="status">{aviso}</p>}
    {!datos.items ? <EstadoCarga {...datos} /> : visibles.length ? <div className="table-responsive">
      <table className="table table-dark align-middle" aria-label="Usuarios registrados">
        <thead><tr><th scope="col">Nombre</th><th scope="col">Apodo</th><th scope="col"><span className="visually-hidden">Acción</span></th></tr></thead>
        <tbody>{visibles.map(({ id, nombre, apodo }) => <tr key={id}>
          <td>{nombre}</td><td>{apodo || 'Sin apodo'}</td>
          <td>{apodo && <button type="button" className="btn btn-sm btn-outline-light"
            aria-label={'Copiar apodo de ' + apodo} onClick={() => copiar(apodo)}>Copiar apodo</button>}</td>
        </tr>)}</tbody>
      </table>
    </div> : <p role="status">{datos.items.length ? 'No se encontraron coincidencias.' : 'Aún no hay usuarios registrados.'}</p>}
  </section>;
}
