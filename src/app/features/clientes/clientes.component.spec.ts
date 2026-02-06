import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ClientesComponent } from './clientes.component';
import { Clientes } from './services/clientes';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { of, throwError } from 'rxjs';
import { Cliente } from './interfaces/cliente';

describe('ClientesComponent', () => {
  let component: ClientesComponent;
  let fixture: ComponentFixture<ClientesComponent>;
  let clientesService: any;

  beforeEach(async () => {
    const clientesServiceSpy = {
      obtenerClientes: vi.fn(),
      crearCliente: vi.fn(),
      actualizarCliente: vi.fn(),
      eliminarCliente: vi.fn(),
      obtenerClientePorId: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [ClientesComponent, ReactiveFormsModule, HttpClientTestingModule],
      providers: [
        FormBuilder,
        { provide: Clientes, useValue: clientesServiceSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ClientesComponent);
    component = fixture.componentInstance;
    clientesService = TestBed.inject(Clientes);
  });

  describe('guardarCliente - Crear cliente', () => {
    it('deberia crear un cliente exitosamente cuando el formulario es valido', fakeAsync(() => {
      const clienteData = {
        nombre: 'Juan Perez',
        genero: 'Masculino',
        edad: 30,
        identificacion: '1234567890',
        direccion: 'Calle 123',
        telefono: '0991234567',
        contrasena: '',
      };

      const clienteResponse: Cliente = {
        clienteId: 1,
        nombre: 'Juan Perez',
        genero: 'Masculino',
        edad: 30,
        identificacion: '1234567890',
        direccion: 'Calle 123',
        telefono: '0991234567',
        estado: true,
      };

      clientesService.crearCliente.mockReturnValue(of(clienteResponse));
      clientesService.obtenerClientes.mockReturnValue(
        of({
          content: [],
          pageable: {
            pageNumber: 0,
            pageSize: 10,
            offset: 0,
            unpaged: false,
            paged: true,
            sort: { unsorted: true, sorted: false, empty: true },
          },
          totalPages: 0,
          totalElements: 0,
          last: true,
          first: true,
          size: 10,
          number: 0,
          numberOfElements: 0,
          empty: true,
        })
      );

      component.clienteForm.patchValue(clienteData);
      component.guardarCliente();
      tick();

      expect(clientesService.crearCliente).toHaveBeenCalledWith(clienteData);
      expect(component.guardando()).toBe(false);
      expect(component.mensajeExito()).toBe('Cliente creado exitosamente.');
      expect(component.mostrarModal()).toBe(false);
    }));

    it('deberia capturar y manejar el error cuando la creacion del cliente falla', fakeAsync(() => {
      const clienteData = {
        nombre: 'Juan Perez',
        genero: 'Masculino',
        edad: 30,
        identificacion: '1234567890',
        direccion: 'Calle 123',
        telefono: '0991234567',
        contrasena: '',
      };

      const errorResponse = {
        error: { message: 'Error del servidor' },
        status: 500,
        statusText: 'Error del servidor',
      };

      clientesService.crearCliente.mockReturnValue(throwError(() => errorResponse));

      component.clienteForm.patchValue(clienteData);
      component.guardarCliente();
      tick();

      expect(clientesService.crearCliente).toHaveBeenCalledWith(clienteData);
      expect(component.guardando()).toBe(false);
      expect(component.mensajeErrorFormulario()).toBe('Error al crear el cliente. Por favor, intente nuevamente.');
      expect(component.mensajeExito()).toBe('');
    }));

    it('no deberia crear el cliente si el formulario es invalido', () => {
      component.clienteForm.patchValue({
        nombre: '',
        genero: '',
        edad: null,
        identificacion: '',
        direccion: '',
        telefono: '',
        contrasena: '',
      });

      component.guardarCliente();

      expect(clientesService.crearCliente).not.toHaveBeenCalled();
      expect(component.mensajeErrorFormulario()).toBe(
        'Por favor, complete todos los campos requeridos correctamente.'
      );
    });
  });
});
