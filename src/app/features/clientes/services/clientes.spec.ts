import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { Clientes } from './clientes';
import { Cliente } from '../interfaces/cliente';

describe('Clientes Service', () => {
  let service: Clientes;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [Clientes],
    });

    service = TestBed.inject(Clientes);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('crearCliente', () => {
    it('debería realizar una llamada HTTP POST exitosa con los datos correctos', () => {
      const clienteInput: Partial<Cliente> = {
        nombre: 'Juan Pérez',
        genero: 'Masculino',
        edad: 30,
        identificacion: '1234567890',
        direccion: 'Calle 123',
        telefono: '0991234567',
        estado: true,
      };

      const clienteResponse: Cliente = {
        clienteId: 1,
        nombre: 'Juan Pérez',
        genero: 'Masculino',
        edad: 30,
        identificacion: '1234567890',
        direccion: 'Calle 123',
        telefono: '0991234567',
        estado: true,
      };

      service.crearCliente(clienteInput).subscribe((response) => {
        expect(response).toEqual(clienteResponse);
      });

      const req = httpMock.expectOne('http://localhost:8080/movimientos/api/clientes');
      expect(req.request.method).toBe('POST');
      expect(req.request.url).toBe('http://localhost:8080/movimientos/api/clientes');
      expect(req.request.body).toEqual(clienteInput);
      req.flush(clienteResponse);
    });

    it('debería capturar y propagar el error cuando la llamada HTTP falla', () => {
      const clienteInput: Partial<Cliente> = {
        nombre: 'Juan Pérez',
        genero: 'Masculino',
        edad: 30,
        identificacion: '1234567890',
        direccion: 'Calle 123',
        telefono: '0991234567',
        estado: true,
      };

      const errorResponse = {
        status: 500,
        statusText: 'Error del servidor',
      };

      service.crearCliente(clienteInput).subscribe({
        next: () => {
          throw new Error('Debería haber fallado');
        },
        error: (error) => {
          expect(error.status).toBe(500);
          expect(error.statusText).toBe('Error del servidor');
        },
      });

      const req = httpMock.expectOne('http://localhost:8080/movimientos/api/clientes');
      expect(req.request.method).toBe('POST');
      req.flush({}, errorResponse);
    });
  });
});
