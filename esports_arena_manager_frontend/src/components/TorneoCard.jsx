
import { useState } from 'react';
import { cuposDisponibles as libres, abierto, portada } from './arenaRules';

export function TorneoCard({ torneo, onSeleccionar }) {
  const cuposDisponibles = libres(torneo);
  const estaLleno = cuposDisponibles <= 0;
  const cerrado = !abierto(torneo);

  const [fallida,setFallida]=useState('');
  const imagen=portada(torneo);
  return (
    /* h-100 asegura que todas las tarjetas tengan la misma altura en la fila */
    <div className="card bg-superficie border-superficie text-light h-100 shadow-sm">
      {imagen && imagen !== fallida ? <img className="arena-portada" src={imagen} alt={torneo.juego} onError={()=>setFallida(imagen)}/> : <div className="arena-portada reserva">{torneo.juego}</div>}
      <div className="card-body d-flex flex-column justify-content-between p-4">
        <div>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <span className="badge bg-dark text-acento border border-info">
              {torneo.juego}
            </span>
            <span className={`badge ${(estaLleno || cerrado) ? 'bg-danger' : 'bg-success'}`}>
              {estaLleno ? 'CUPOS AGOTADOS' : cerrado ? 'CERRADO' : `${cuposDisponibles} CUPOS`}
            </span>
          </div>

          <h4 className="card-title text-light fw-bold mb-2">{torneo.nombre}</h4>
          <p className="text-secondary small mb-1">
            Cierre de inscripción: <strong className="text-light">{torneo.cierreInscripcion}</strong>
          </p>
        </div>

        <p className="small mt-3 mb-0">{torneo.inscritos}/{torneo.cuposMaximos} equipos · Mínimo {torneo.integrantesMinimos} integrantes</p>
        <div className="mt-4">
          <button 
            className="btn btn-primario w-100 py-2"
            onClick={() => onSeleccionar(torneo)}
            disabled={estaLleno || cerrado}
          >
            {estaLleno || cerrado ? 'Inscripciones Cerradas' : 'Inscribir Equipo'}
          </button>
        </div>
      </div>
    </div>
  );
}
