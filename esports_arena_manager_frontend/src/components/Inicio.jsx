import { useState } from 'react';
import { abierto } from './arenaRules';
import { TorneoCard } from './TorneoCard';
import { EstadoCarga } from './EstadoCarga';
import paisaje from '../assets/juegos/valorant.webp';

export function Inicio({ catalogo, navegar, seleccionar }) {
  const [tab,setTab] = useState('abiertos');
  const abiertos = (catalogo.items ?? []).filter(abierto);
  const destacados = tab === 'cierres'
    ? abiertos.filter(t=>t.cierreInscripcion).sort((a,b)=>a.cierreInscripcion.localeCompare(b.cierreInscripcion))
    : abiertos;
  return <div className="container arena-inicio">
    <header className="arena-hero" style={{backgroundImage:`linear-gradient(90deg,#111322 8%,rgba(17,19,34,.82) 46%,rgba(17,19,34,.14)),url("${paisaje}")`}}>
      <h1>eSports<br/><em>Arena Manager</em></h1>
      <p>Encuentra un torneo, reúne a tu equipo y reserva un cupo para competir.</p>
      <button className="btn btn-primario" onClick={()=>navegar('torneos')}>Explorar torneos →</button>
    </header>
    <section className="my-5"><h2>Convocatorias</h2>
      <div className="arena-tabs" aria-label="Orden de convocatorias">
        {['abiertos','cierres'].map((key,i)=><button key={key} aria-pressed={tab===key} onClick={()=>setTab(key)}>{['Abiertas','Próximos cierres'][i]}</button>)}
      </div>
      {!catalogo.items ? <EstadoCarga {...catalogo}/> : destacados.length ? <div className="arena-grid">
        {destacados.slice(0,3).map(t=><TorneoCard key={t.id} torneo={t} onSeleccionar={seleccionar}/>)}
      </div> : <p>Aún no hay convocatorias abiertas.</p>}
    </section>
  </div>;
}
