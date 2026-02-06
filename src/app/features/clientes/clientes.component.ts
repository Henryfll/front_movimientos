import { Component, OnInit, signal, computed, inject, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Clientes } from './services/clientes';
import { Cliente } from './interfaces/cliente';
import { PaginacionCliente } from './interfaces/paginacion.cliente';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './clientes.component.html',
  styleUrl: './clientes.component.css'
})
export class ClientesComponent implements OnInit {
  private clientesService = inject(Clientes);
  private fb = inject(FormBuilder);
  private ngZone = inject(NgZone);
  private router = inject(Router);

  // Writable signals
  paginaSignal = signal<number>(0);
  loading = signal<boolean>(true);
  error = signal<string>('');
  paginacionData = signal<PaginacionCliente | null>(null);
  terminoBusqueda = signal<string>('');

  // Signals para el modal de formulario
  mostrarModal = signal<boolean>(false);
  guardando = signal<boolean>(false);
  mensajeExito = signal<string>('');
  mensajeErrorFormulario = signal<string>('');
  modoEdicion = signal<boolean>(false);
  clienteEditandoId = signal<number | null>(null);

  // Signals para el modal de confirmación de eliminación
  mostrarModalEliminar = signal<boolean>(false);
  clienteAEliminarId = signal<number | null>(null);
  eliminando = signal<boolean>(false);

  // Formulario reactivo
  clienteForm!: FormGroup;

  // Almacenar todos los clientes cargados para filtrar
  private todosLosClientes: Cliente[] = [];

  // Computed signals para clientes filtrados
  clientesFiltrados = computed(() => {
    const termino = this.terminoBusqueda().toLowerCase().trim();
    if (!termino) {
      return this.todosLosClientes;
    }
    return this.todosLosClientes.filter(cliente =>
      cliente.identificacion.toLowerCase().includes(termino) ||
      cliente.nombre.toLowerCase().includes(termino) ||
      cliente.genero.toLowerCase().includes(termino) ||
      cliente.edad.toString().includes(termino) ||
      cliente.direccion.toLowerCase().includes(termino) ||
      cliente.telefono.toLowerCase().includes(termino) ||
      (cliente.estado ? 'activo' : 'inactivo').includes(termino)
    );
  });

  // Computed signals para paginación de resultados filtrados
  totalElementosFiltrados = computed(() => this.clientesFiltrados().length);
  totalPaginasFiltradas = computed(() => {
    const tamanioPagina = this.paginacionData()?.size ?? 10;
    return Math.ceil(this.totalElementosFiltrados() / tamanioPagina);
  });

  Math = Math;

  ngOnInit(): void {
    this.inicializarFormulario();
    this.cargarClientes();
  }

  private inicializarFormulario(): void {
    this.clienteForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      genero: [''],
      edad: [null, [Validators.required, Validators.min(1)]],
      identificacion: ['', [Validators.required]],
      direccion: ['', [Validators.required]],
      telefono: ['', [Validators.required]],
      contrasena: ['']
    });
  }

  private cargarClientes(): void {
    this.ngZone.run(() => {
      this.loading.set(true);
      this.error.set('');
      const pagina = this.paginaSignal();

      this.clientesService.obtenerClientes(pagina).subscribe({
        next: (response) => {
          this.paginacionData.set(response);
          this.todosLosClientes = response.content;
          this.loading.set(false);
        },
        error: (err) => {
          this.error.set('Error al cargar los clientes. Por favor, intente nuevamente.');
          this.loading.set(false);
          console.error('Error:', err);
        }
      });
    });
  }

  cambiarPagina(pagina: number): void {
    if (pagina >= 0 && pagina < this.totalPaginasFiltradas()) {
      this.paginaSignal.set(pagina);
    }
  }

  getPaginaActual(): number {
    return this.paginaSignal();
  }

  getTotalPaginas(): number {
    return this.totalPaginasFiltradas();
  }

  getTotalElementos(): number {
    return this.totalElementosFiltrados();
  }

  getArrayPaginas(): number[] {
    const totalPaginas = this.getTotalPaginas();
    return Array.from({ length: totalPaginas }, (_, i) => i);
  }

  // Obtener clientes para la página actual (con filtro aplicado)
  getClientesPaginaActual(): Cliente[] {
    const tamanioPagina = this.paginacionData()?.size ?? 10;
    const pagina = this.paginaSignal();
    const inicio = pagina * tamanioPagina;
    const fin = inicio + tamanioPagina;
    return this.clientesFiltrados().slice(inicio, fin);
  }

  // Método para acceder a datos de paginación de forma segura
  getPageNumber(): number {
    return this.paginacionData()?.number ?? 0;
  }

  getPageSize(): number {
    return this.paginacionData()?.size ?? 10;
  }

  private paginaData(): PaginacionCliente | null {
    return this.paginacionData();
  }

  // Resetear página cuando se escribe en el busca
  onBusquedaChange(): void {
    this.paginaSignal.set(0);
  }

  // Métodos para el modal de formulario
  abrirModalNuevo(): void {
    this.modoEdicion.set(false);
    this.clienteEditandoId.set(null);
    this.clienteForm.reset({ genero: '', contrasena: '' });
    this.clienteForm.get('identificacion')?.enable();
    this.mostrarModal.set(true);
    this.mensajeErrorFormulario.set('');
  }

  abrirModalEdicion(cliente: Cliente): void {
    this.modoEdicion.set(true);
    this.clienteEditandoId.set(cliente.clienteId);
    this.clienteForm.patchValue({
      nombre: cliente.nombre,
      genero: cliente.genero,
      edad: cliente.edad,
      identificacion: cliente.identificacion,
      direccion: cliente.direccion,
      telefono: cliente.telefono,
      contrasena: ''
    });
    this.clienteForm.get('identificacion')?.disable();
    this.mostrarModal.set(true);
    this.mensajeErrorFormulario.set('');
  }

  cerrarModal(): void {
    this.mostrarModal.set(false);
    this.clienteForm.reset({ genero: '', contrasena: '' });
    this.clienteForm.get('identificacion')?.enable();
    this.mensajeErrorFormulario.set('');
  }

  guardarCliente(): void {
    if (this.clienteForm.invalid) {
      this.mensajeErrorFormulario.set('Por favor, complete todos los campos requeridos correctamente.');
      return;
    }

    this.guardando.set(true);
    this.mensajeErrorFormulario.set('');

    const clienteData = this.clienteForm.getRawValue();

    if (this.modoEdicion()) {
      // Modo edición - PUT
      const id = this.clienteEditandoId();
      if (id) {
        this.ngZone.run(() => {
          this.clientesService.actualizarCliente(id, clienteData).subscribe({
            next: () => {
              this.guardando.set(false);
              this.mensajeExito.set('Cliente actualizado exitosamente.');
              this.cerrarModal();
              this.cargarClientes();

              setTimeout(() => {
                this.mensajeExito.set('');
              }, 3000);
            },
            error: (err) => {
              this.guardando.set(false);
              const mensaje = err.error?.message || 'Error al actualizar el cliente. Por favor, intente nuevamente.';
              this.mensajeErrorFormulario.set(mensaje);
              console.error('Error al actualizar cliente:', err);
            }
          });
        });
      }
    } else {
      // Modo creación - POST
      this.ngZone.run(() => {
        this.clientesService.crearCliente(clienteData).subscribe({
          next: () => {
            this.guardando.set(false);
            this.mensajeExito.set('Cliente creado exitosamente.');
            this.cerrarModal();
            this.paginaSignal.set(0);
            this.cargarClientes();

            setTimeout(() => {
              this.mensajeExito.set('');
            }, 3000);
          },
          error: (err) => {
            this.guardando.set(false);
            const mensaje = err.error?.message || 'Error al crear el cliente. Por favor, intente nuevamente.';
            this.mensajeErrorFormulario.set(mensaje);
            console.error('Error al crear cliente:', err);
          }
        });
      });
    }
  }

  // Métodos para el modal de confirmación de eliminación
  abrirModalEliminar(clienteId: number): void {
    this.clienteAEliminarId.set(clienteId);
    this.mostrarModalEliminar.set(true);
  }

  cerrarModalEliminar(): void {
    this.mostrarModalEliminar.set(false);
    this.clienteAEliminarId.set(null);
  }

  confirmarEliminar(): void {
    const id = this.clienteAEliminarId();
    if (id) {
      this.eliminando.set(true);
      this.ngZone.run(() => {
        this.clientesService.eliminarCliente(id).subscribe({
          next: () => {
            this.eliminando.set(false);
            this.mensajeExito.set('Cliente eliminado exitosamente.');
            this.cerrarModalEliminar();
            this.cargarClientes();

            setTimeout(() => {
              this.mensajeExito.set('');
            }, 3000);
          },
          error: (err) => {
            this.eliminando.set(false);
            const mensaje = err.error?.message || 'Error al eliminar el cliente. Por favor, intente nuevamente.';
            this.error.set(mensaje);
            this.cerrarModalEliminar();
            console.error('Error al eliminar cliente:', err);
          }
        });
      });
    }
  }

  // Cerrar modal con Escape
  handleKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      this.cerrarModal();
      this.cerrarModalEliminar();
    }
  }

  // Cerrar modal al hacer clic fuera
  cerrarModalOverlay(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (target.classList.contains('modal-overlay')) {
      this.cerrarModal();
      this.cerrarModalEliminar();
    }
  }

  // Getters para el formulario
  get f() {
    return this.clienteForm.controls;
  }

  get tituloModal(): string {
    return this.modoEdicion() ? 'Editar Cliente' : 'Nuevo Cliente';
  }

  get botonGuardarTexto(): string {
    return this.guardando() ? 'Guardando...' : (this.modoEdicion() ? 'Actualizar' : 'Guardar');
  }

  // Navegar a la página de cuentas del cliente
  navegarACuentas(clienteId: number): void {
    this.router.navigate(['/cuentas', clienteId]);
  }

  // Navegar a la página de reportes del cliente
  navegarAReportes(clienteId: number): void {
    this.router.navigate(['/reportes', clienteId]);
  }
}
