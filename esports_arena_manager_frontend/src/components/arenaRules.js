import lol from '../assets/juegos/lol.jpg';
import valorant from '../assets/juegos/valorant.webp';
import rocket from '../assets/juegos/rocket.jpg';

export const portadas = { 'league of legends': lol, lol, valorant, 'rocket league': rocket };
export const cuposDisponibles = t => Math.max(0, t.cuposMaximos - t.inscritos);
export function fueraDePlazo(t, hoy = new Date()) {
  if (!t.cierreInscripcion) return false;
  const diaLocal = [hoy.getFullYear(), String(hoy.getMonth()+1).padStart(2,'0'), String(hoy.getDate()).padStart(2,'0')].join('-');
  return t.cierreInscripcion < diaLocal;
}
export const abierto = t => t.estado?.toUpperCase() === 'ABIERTO' && cuposDisponibles(t) > 0 && !fueraDePlazo(t);
export const compatible = (e,t) => e.juego.trim().toLowerCase() === t.juego.trim().toLowerCase()
  && e.integrantes.length >= t.integrantesMinimos;

export function filtrar(torneos, { texto='', juego='', estado='', desde='', hasta='' } = {}) {
  return torneos.filter(t => t.nombre.toLowerCase().includes(texto.trim().toLowerCase())
    && (!juego || t.juego === juego)
    && (!estado || abierto(t) === (estado === 'abiertos'))
    && (!desde || t.cierreInscripcion >= desde)
    && (!hasta || t.cierreInscripcion <= hasta));
}
export function portada(t) {
  if (t.imagenUrl?.startsWith('https://')) return t.imagenUrl;
  return portadas[t.juego?.trim().toLowerCase()];
}
