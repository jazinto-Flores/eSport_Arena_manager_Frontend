import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { PerfilJugador } from './components/PerfilJugador';
import { GestionEquipos } from './components/GestionEquipos';
import { FormInscripcion } from './components/FormInscripcion';
import { api } from './services/arena';

const original = { ...api };
const perfil = { apodo: 'Luna', avatar: null, sancionado: false };
beforeEach(() => {
  api.perfil = async () => perfil;
  api.equipos = async () => [];
});
afterEach(() => { cleanup(); Object.assign(api, original); });

describe('Perfiles y participación', () => {
  it('guarda el apodo y conserva la foto si no se eligió otra', async () => {
    let enviado;
    api.guardarPerfil = async body => { enviado = body; return { ...perfil, ...body }; };
    render(<PerfilJugador session={{rol:'JUGADOR'}}/>);
    fireEvent.change(await screen.findByLabelText('Mi apodo'), {target:{value:'LunaDos'}});
    fireEvent.click(screen.getByText('Guardar perfil'));
    await screen.findByText('Perfil guardado.');
    expect(enviado).toEqual({apodo:'LunaDos', avatar:null});
    expect(screen.queryByText('Consultar sanción')).toBe(null);
  });
  it('permite al administrador consultar una sanción', async () => {
    api.jugador = async apodo => ({apodo, sancionado:true});
    render(<PerfilJugador session={{rol:'ADMIN'}}/>);
    fireEvent.change(screen.getByLabelText('Apodo para consultar sanciones'), {target:{value:'ToxicRage'}});
    fireEvent.click(screen.getByText('Consultar sanción'));
    await screen.findByText(/ToxicRage · Sanción disciplinaria activa/);
  });
  it('rechaza un integrante inexistente antes de agregarlo al borrador', async () => {
    api.integrante = async () => { throw new Error('No existe un usuario con ese apodo.'); };
    render(<GestionEquipos/>);
    await screen.findByText('Aún no hay equipos registrados.');
    fireEvent.change(screen.getByLabelText('Apodo del integrante'), {target:{value:'Inexistente'}});
    fireEvent.click(screen.getByText('Agregar integrante'));
    await screen.findByText('No existe un usuario con ese apodo.');
    expect(screen.queryByRole('button',{name:'Quitar a Inexistente'})).toBe(null);
  });
  it('muestra la foto del perfil junto al integrante del equipo guardado', async () => {
    api.equipos = async () => [{id:'1', nombre:'Estrellas', juego:'Valorant', integrantes:[{apodo:'Luna',avatar:'/luna.jpg'}]}];
    render(<GestionEquipos/>);
    const nombre = await screen.findByText('Luna');
    expect(nombre.querySelector('img').getAttribute('src')).toBe('/luna.jpg');
  });
  it('explica al jugador sancionado el bloqueo de inscripción aunque no tenga equipo', async () => {
    render(<FormInscripcion torneo={{nombre:'Copa',juego:'Valorant',integrantesMinimos:1}} sancionado/>);
    await screen.findByText(/La inscripción está bloqueada/);
    expect(screen.queryByText('Confirmar inscripción')).toBe(null);
  });
});
