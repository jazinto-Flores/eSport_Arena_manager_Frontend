import {render,screen,cleanup,fireEvent} from '@testing-library/react';
import {cuposDisponibles,fueraDePlazo,compatible,abierto,filtrar,portada} from './components/arenaRules';
import { ListaTorneos } from './components/ListaTorneos';
import { Inicio } from './components/Inicio';
import { Navbar } from './components/Navbar';
const copa={id:'a',nombre:'Copa Norte',juego:'Valorant',estado:'ABIERTO',cuposMaximos:5,inscritos:2,integrantesMinimos:2,cierreInscripcion:'2099-03-12'};
const sur={...copa,id:'b',nombre:'Liga Sur',juego:'Rocket League',estado:'CERRADO'};
afterEach(cleanup);
describe('Reglas del catálogo',()=>{
  it('descuenta las plazas ocupadas',()=>expect(cuposDisponibles(copa)).toBe(3));
  it('limita los cupos a cero ante datos históricos inconsistentes',()=>expect(cuposDisponibles({...copa,inscritos:8})).toBe(0));
  it('admite el último día del plazo',()=>expect(fueraDePlazo(copa,new Date(2099,2,12,23))).toBe(false));
  it('detecta el día posterior al cierre',()=>expect(fueraDePlazo(copa,new Date(2099,2,13))).toBe(true));
  it('bloquea un torneo cerrado con cupos',()=>expect(abierto(sur)).toBe(false));
  it('acepta un equipo completo del juego correcto',()=>expect(compatible({juego:'VALORANT',integrantes:[1,2]},copa)).toBe(true));
  it('rechaza equipos incompletos',()=>expect(compatible({juego:'Valorant',integrantes:[1]},copa)).toBe(false));
  it('rechaza equipos completos de otro juego',()=>expect(compatible({juego:'LoL',integrantes:[1,2]},copa)).toBe(false));
  it('combina nombre, juego y estado',()=>expect(filtrar([sur,copa],{texto:' NORTE ',juego:'Valorant',estado:'abiertos'})).toEqual([copa]));
  it('excluye cierres fuera del intervalo',()=>expect(filtrar([copa],{desde:'2100-01-01'})).toEqual([]));
  it('usa la portada personalizada HTTPS',()=>expect(portada({...copa,imagenUrl:'https://example.org/game.jpg'})).toBe('https://example.org/game.jpg'));
  it('muestra una portada incluida para Valorant',()=>expect(Boolean(portada(copa))).toBe(true));
});
describe('Vistas de navegación',()=>{
  it('filtra sin coincidencias y permite limpiar',()=>{
    render(<ListaTorneos torneos={[copa]} />);
    fireEvent.change(screen.getByLabelText('Buscar por nombre'),{target:{value:'otro'}});
    expect(screen.getByRole('status').textContent).toContain('Sin torneos');
    fireEvent.click(screen.getByText('Limpiar'));expect(screen.getByText('Copa Norte')).toBeTruthy();
  });
  it('la portada abre el catálogo',()=>{
    let destino;render(<Inicio catalogo={{items:[]}} navegar={v=>destino=v}/>);
    fireEvent.click(screen.getByText(/Explorar torneos/));expect(destino).toBe('torneos');
  });
  it('oculta la administración al visitante',()=>{
    render(<Navbar vistaActual="inicio"/>);expect(screen.queryByText('Administrar torneos')).toBe(null);
  });
});
