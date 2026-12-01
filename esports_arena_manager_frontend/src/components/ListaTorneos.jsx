import { useState } from 'react';
import { TorneoCard } from './TorneoCard';
import { filtrar } from './arenaRules';

export function ListaTorneos({torneos,onSeleccionarTorneo}) {
  const [f,setF]=useState({});
  const props = campo => ({className:'form-control',value:f[campo] ?? '',onChange:e=>setF({...f,[campo]:e.target.value})});
  const lista=filtrar(torneos,f);
  return <section className="container my-4"><h1>Torneos disponibles</h1>
    <div className="arena-filtros my-4">
      <label>Buscar por nombre<input type="search" {...props('texto')}/></label>
      <label>Juego<select {...props('juego')}><option value="">Todos</option>{[...new Set(torneos.map(t=>t.juego))].sort().map(j=><option key={j}>{j}</option>)}</select></label>
      <label>Inscripción<select {...props('estado')}><option value="">Todas</option><option value="abiertos">Abierta</option><option value="cerrados">Cerrada</option></select></label>
      <label>Cierre desde<input type="date" {...props('desde')}/></label>
      <label>Cierre hasta<input type="date" {...props('hasta')}/></label>
      <button className="btn btn-outline-light" onClick={()=>setF({})}>Limpiar</button>
    </div>
    {lista.length ? <div className="arena-grid">{lista.map(t=><TorneoCard key={t.id} torneo={t} onSeleccionar={onSeleccionarTorneo}/>)}</div> : <p role="status">Sin torneos para estos filtros.</p>}
  </section>;
}
