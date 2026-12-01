import { useState } from 'react';
import { api } from '../services/arena';
import { useColeccion } from '../services/useColeccion';
import { abierto, compatible } from './arenaRules';
import { EstadoCarga } from './EstadoCarga';

export function PlantillasTorneo({ torneo, actualizar }) {
  const equipos=useColeccion(api.equipos);
  const altas=useColeccion(api.inscripciones);
  const [id,setId]=useState('');
  const [ocupado,setOcupado]=useState(false);
  const [error,setError]=useState('');
  const [aviso,setAviso]=useState('');
  const registros=(altas.items ?? []).filter(r=>r.torneoId===torneo.id);
  const inscritos=new Set(registros.map(r=>r.equipoId));
  const candidatos=(equipos.items ?? []).filter(e=>!inscritos.has(e.id) && compatible(e,torneo));
  async function cambiar(accion,mensaje) {
    setOcupado(true); setError(''); setAviso('');
    try {
      await accion(); setId(''); setAviso(mensaje); altas.reload(); actualizar();
    } catch (e) {setError(e.message);} finally {setOcupado(false);}
  }
  return <section className="p-3 my-2 border rounded"><h3 className="h5">Equipos inscritos en {torneo.nombre}</h3>
    {error && <p role="alert">{error}</p>}{aviso && <p role="status">{aviso}</p>}
    {!equipos.items && <EstadoCarga {...equipos}/>} {!altas.items && <EstadoCarga {...altas}/>}
    {equipos.items && altas.items && <>
      {registros.length===0 && <p>Todavía no hay equipos inscritos.</p>}
      <ul className="list-unstyled">{registros.map(r=>{
        const e=equipos.items.find(item=>item.id===r.equipoId);
        return <li className="arena-roster" key={r.id}><span><strong>{e?.nombre ?? r.equipoId}</strong><small>{e?.propietarioEmail ?? r.propietarioEmail} · {e?.integrantes.map(m=>m.apodo).join(', ')}</small></span>
          <button disabled={ocupado} className="btn btn-outline-warning" onClick={()=>{
            if(window.confirm('¿Retirar este equipo del torneo y liberar su cupo?')) cambiar(()=>api.retirar(r.id),'Equipo retirado.');
          }}>Retirar del torneo</button></li>;
      })}</ul>
      {abierto(torneo) && candidatos.length>0 ? <div className="d-flex gap-2 align-items-end flex-wrap">
        <label>Equipo para añadir<select className="form-select" value={id} onChange={e=>setId(e.target.value)}><option value="">Seleccionar equipo</option>{candidatos.map(e=><option key={e.id} value={e.id}>{e.nombre} · {e.propietarioEmail}</option>)}</select></label>
        <button disabled={ocupado || !id} className="btn btn-primario" onClick={()=>cambiar(()=>api.inscribir({torneoId:torneo.id,equipoId:id}),'Equipo inscrito.')}>Añadir al torneo</button>
      </div> : <p>{abierto(torneo)?'Sin equipos compatibles disponibles.':'Inscripción cerrada.'}</p>}
    </>}
  </section>;
}
