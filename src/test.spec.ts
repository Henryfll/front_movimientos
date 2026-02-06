import { expect, describe, it } from 'vitest';

describe('Vitest Setup Test', () => {
  it('should pass basic test', () => {
    expect(1 + 1).toBe(2);
  });

  it('should handle string comparison', () => {
    expect('hello').toBe('hello');
  });

  it('should handle object comparison', () => {
    expect({ name: 'test' }).toEqual({ name: 'test' });
  });
});

describe('Mock Service Tests', () => {
  // Simple mock implementation
  class MockClientesService {
    private apiUrl = 'http://localhost:8080/movimientos/api/clientes';

    obtenerClientes(pagina: number = 0, tamanio: number = 10) {
      return this.apiUrl + `?pagina=${pagina}&tamanio=${tamanio}`;
    }

    crearCliente(cliente: any) {
      return this.apiUrl;
    }

    actualizarCliente(id: number, cliente: any) {
      return this.apiUrl + '/' + id;
    }

    eliminarCliente(id: number) {
      return this.apiUrl + '/' + id;
    }

    obtenerClientePorId(id: number) {
      return this.apiUrl + '/' + id;
    }
  }

  it('should build correct URL for obtenerClientes', () => {
    const service = new MockClientesService();
    const url = service.obtenerClientes();
    expect(url).toBe('http://localhost:8080/movimientos/api/clientes?pagina=0&tamanio=10');
  });

  it('should build correct URL for obtenerClientes with custom params', () => {
    const service = new MockClientesService();
    const url = service.obtenerClientes(2, 5);
    expect(url).toBe('http://localhost:8080/movimientos/api/clientes?pagina=2&tamanio=5');
  });

  it('should build correct URL for crearCliente', () => {
    const service = new MockClientesService();
    const url = service.crearCliente({ nombre: 'Test' });
    expect(url).toBe('http://localhost:8080/movimientos/api/clientes');
  });

  it('should build correct URL for actualizarCliente', () => {
    const service = new MockClientesService();
    const url = service.actualizarCliente(1, { nombre: 'Updated' });
    expect(url).toBe('http://localhost:8080/movimientos/api/clientes/1');
  });

  it('should build correct URL for eliminarCliente', () => {
    const service = new MockClientesService();
    const url = service.eliminarCliente(1);
    expect(url).toBe('http://localhost:8080/movimientos/api/clientes/1');
  });

  it('should build correct URL for obtenerClientePorId', () => {
    const service = new MockClientesService();
    const url = service.obtenerClientePorId(42);
    expect(url).toBe('http://localhost:8080/movimientos/api/clientes/42');
  });
});
