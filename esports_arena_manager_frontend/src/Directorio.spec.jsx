import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { DirectorioUsuarios } from './components/DirectorioUsuarios';
import { Navbar } from './components/Navbar';
import { api } from './services/arena';

const original = api.usuarios;
afterEach(() => { cleanup(); api.usuarios = original; });

describe('Directorio de usuarios', () => {
  it('incluye cuentas sin apodo y filtra los apodos sin distinguir mayúsculas', async () => {
    api.usuarios = async () => [
      { id: 10, nombre: 'Ana', apodo: null },
      { id: 11, nombre: 'Juan', apodo: 'Luna92' }
    ];
    render(<DirectorioUsuarios />);
    await screen.findByText('Sin apodo');
    expect(screen.getAllByRole('button').length).toBe(1);
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: ' LUNA ' } });
    expect(screen.getByText('Juan')).toBeTruthy();
    expect(screen.queryByText('Ana')).toBe(null);
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'sin coincidencia' } });
    expect(screen.getByRole('status').textContent).toContain('No se encontraron');
  });

  it('muestra el enlace únicamente al administrador', () => {
    const { rerender } = render(<Navbar session={{ rol: 'JUGADOR' }} />);
    expect(screen.queryByRole('button', { name: 'Usuarios' })).toBe(null);
    rerender(<Navbar session={{ rol: 'ADMIN' }} />);
    expect(screen.getByRole('button', { name: 'Usuarios' })).toBeTruthy();
  });
});
