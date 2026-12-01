import {render,screen,fireEvent,cleanup} from '@testing-library/react';
import {AdminTorneos} from './components/AdminTorneos';
import {PlantillasTorneo} from './components/PlantillasTorneo';
import {api} from './services/arena';

const original={...api};
const copa={id:'c1',nombre:'Copa Sur',estado:'ABIERTO',juego:'Valorant',integrantesMinimos:1,cuposMaximos:4,inscritos:1,cierreInscripcion:'2099-12-01'};
const equipo={id:'e1',nombre:'Cóndores',juego:'Valorant',propietarioEmail:'m@example.test',integrantes:[{apodo:'Kai',rol:'Titular'}]};
const reg={id:'r1',torneoId:'c1',equipoId:'e1'};
const confirmar=window.confirm;
afterEach(()=>{ cleanup(); Object.assign(api,original);window.confirm=confirmar; });
describe('Administración de torneos',()=>{
  it('carga juego y cupos al editar',()=>{
    render(<AdminTorneos catalogo={{items:[copa],reload:()=>{}}}/>);
    fireEvent.click(screen.getByRole('button',{name:'Editar'}));
    expect(screen.getByLabelText('Juego').value).toBe('Valorant');
    expect(screen.getByLabelText('Cupos máximos').value).toBe('4');
  });
  it('muestra las plantillas únicamente del torneo seleccionado',async()=>{
    api.equipos=async()=>[equipo];
    api.inscripciones=async()=>[reg,{id:'otra',torneoId:'otro',equipoId:'fuera'}];
    render(<PlantillasTorneo torneo={copa} actualizar={()=>{}}/>);
    await screen.findByText('Cóndores');expect(screen.queryByText('fuera')).toBe(null);
  });
  it('retira la inscripción elegida y conserva el equipo como candidato',async()=>{
    let registros=[reg],retirado;
    api.equipos=async()=>[equipo]; api.inscripciones=async()=>registros;
    api.retirar=async(id)=>{retirado=id; registros=[];};
    window.confirm=()=>true;
    render(<PlantillasTorneo torneo={copa} actualizar={()=>{}}/>);
    fireEvent.click(await screen.findByRole('button',{name:'Retirar del torneo'}));
    await screen.findByRole('option',{name:/Cóndores/});expect(retirado).toBe('r1');
  });
  it('inscribe con los IDs del torneo y el equipo',async()=>{
    let solicitud;
    api.equipos=async()=>[equipo];api.inscripciones=async()=>solicitud?[reg]:[];
    api.inscribir=async(body)=>{solicitud=body;};
    render(<PlantillasTorneo torneo={copa} actualizar={()=>{}}/>);
    const select=await screen.findByLabelText('Equipo para añadir');
    fireEvent.change(select,{target:{value:'e1'}});
    fireEvent.click(screen.getByRole('button',{name:'Añadir al torneo'}));
    await screen.findByRole('button',{name:'Retirar del torneo'});
    expect(solicitud).toEqual({torneoId:'c1',equipoId:'e1'});
  });
});
