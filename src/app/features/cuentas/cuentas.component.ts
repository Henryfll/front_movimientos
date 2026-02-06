import { Component, OnInit, signal, inject, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Clientes } from '../clientes/services/clientes';
import { CuentaService } from './services/cuenta';
import { Cliente } from '../clientes/interfaces/cliente';
import { Cuenta } from './interfaces/cuenta';

@Component({
  selector: 'app-cuentas',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './cuenta.component.html',
  styleUrl: './cuenta.component.css'
})
export class CuentasComponent implements OnInit {
  private clientesService = inject(Clientes);
  private cuentaService = inject(CuentaService);
  private fb = inject(FormBuilder);
  private ngZone = inject(NgZone);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  // Signals para datos del cliente
  loadingCliente = signal<boolean>(true);
  errorCliente = signal<string>('');
  cliente = signal<Cliente | null>(null);

  // Signals para cuentas
  loadingCuentas = signal<boolean>(false);
  errorCuentas = signal<string>('');
  cuentas = signal<Cuenta[]>([]);

  // Signals para el modal de formulario
  mostrarModal = signal<boolean>(false);
  guardando = signal<boolean>(false);
  mensajeErrorFormulario = signal<string>('');

  // Signals para el modal de confirmación de eliminación
  mostrarModalEliminar = signal<boolean>(false);
  eliminando = signal<boolean>(false);
  numeroCuentaAEliminar = signal<string>('');

  // Formulario reactivo
  cuentaForm!: FormGroup;

  // ID del cliente (se obtiene de la ruta)
  clienteId: number = 0;

  ngOnInit(): void {
    this.obtenerClienteIdDeRuta();
    this.inicializarFormulario();
    this.cargarDatosCliente();
    this.cargarCuentas();
  }

  private obtenerClienteIdDeRuta(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.clienteId = parseInt(idParam, 10);
    } else {
      // Si no hay parámetro, redirigir a clientes
      this.router.navigate(['/clientes']);
    }
  }

  private inicializarFormulario(): void {
    this.cuentaForm = this.fb.group({
      numeroCuenta: ['', [Validators.required]],
      tipoCuenta: ['', [Validators.required]],
      saldoInicial: [null, [Validators.required, Validators.min(0)]],
      clienteId: [this.clienteId, [Validators.required]]
    });
  }

  private cargarDatosCliente(): void {
    this.ngZone.run(() => {
      this.loadingCliente.set(true);
      this.errorCliente.set('');

      this.clientesService.obtenerClientePorId(this.clienteId).subscribe({
        next: (response) => {
          this.cliente.set(response);
          this.loadingCliente.set(false);
        },
        error: (err) => {
          this.errorCliente.set('Error al cargar los datos del cliente. Por favor, intente nuevamente.');
          this.loadingCliente.set(false);
          console.error('Error:', err);
        }
      });
    });
  }

  private cargarCuentas(): void {
    this.ngZone.run(() => {
      this.loadingCuentas.set(true);
      this.errorCuentas.set('');

      this.cuentaService.obtenerCuentasPorClienteId(this.clienteId).subscribe({
        next: (response) => {
          this.cuentas.set(response);
          this.loadingCuentas.set(false);
        },
        error: (err) => {
          this.errorCuentas.set('Error al cargar las cuentas. Por favor, intente nuevamente.');
          this.loadingCuentas.set(false);
          console.error('Error:', err);
        }
      });
    });
  }

  // Getters para acceder a los datos de forma segura
  getNombreCompleto(): string {
    const c = this.cliente();
    return c ? c.nombre : '';
  }

  getIdentificacion(): string {
    const c = this.cliente();
    return c ? c.identificacion : '';
  }

  getTelefono(): string {
    const c = this.cliente();
    return c ? c.telefono : '';
  }

  getCuentas(): Cuenta[] {
    return this.cuentas();
  }

  getLoadingCuentas(): boolean {
    return this.loadingCuentas();
  }

  tieneCuentas(): boolean {
    return this.cuentas().length > 0;
  }

  getErrorCuentas(): string {
    return this.errorCuentas();
  }

  // Métodos para el modal de formulario
  abrirModal(): void {
    this.cuentaForm.reset({
      tipoCuenta: '',
      saldoInicial: null,
      clienteId: this.clienteId
    });
    this.mostrarModal.set(true);
    this.mensajeErrorFormulario.set('');
  }

  cerrarModal(): void {
    this.mostrarModal.set(false);
    this.cuentaForm.reset({
      tipoCuenta: '',
      saldoInicial: null,
      clienteId: this.clienteId
    });
    this.mensajeErrorFormulario.set('');
  }

  guardarCuenta(): void {
    if (this.cuentaForm.invalid) {
      this.mensajeErrorFormulario.set('Por favor, complete todos los campos requeridos correctamente.');
      return;
    }

    this.guardando.set(true);
    this.mensajeErrorFormulario.set('');

    const cuentaData = this.cuentaForm.getRawValue();

    this.ngZone.run(() => {
      this.cuentaService.crearCuenta(cuentaData).subscribe({
        next: () => {
          this.guardando.set(false);
          this.cerrarModal();
          this.cargarCuentas();
        },
        error: (err) => {
          this.guardando.set(false);
          const mensaje = err.error?.message || 'Error al crear la cuenta. Por favor, intente nuevamente.';
          this.mensajeErrorFormulario.set(mensaje);
          this.errorCuentas.set(mensaje);
          console.error('Error al crear cuenta:', err);
        }
      });
    });
  }

  // Getters para el formulario
  get f() {
    return this.cuentaForm.controls;
  }

  get botonGuardarTexto(): string {
    return this.guardando() ? 'Guardando...' : 'Guardar';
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

  // Métodos para el modal de confirmación de eliminación
  abrirModalEliminar(numeroCuenta: string): void {
    this.numeroCuentaAEliminar.set(numeroCuenta);
    this.mostrarModalEliminar.set(true);
  }

  cerrarModalEliminar(): void {
    this.mostrarModalEliminar.set(false);
    this.numeroCuentaAEliminar.set('');
  }

  confirmarEliminar(): void {
    const numeroCuenta = this.numeroCuentaAEliminar();
    if (numeroCuenta) {
      this.eliminando.set(true);
      this.ngZone.run(() => {
        this.cuentaService.eliminarCuenta(numeroCuenta).subscribe({
          next: () => {
            this.eliminando.set(false);
            this.cerrarModalEliminar();
            this.cargarCuentas();
          },
          error: (err) => {
            this.eliminando.set(false);
            const mensaje = err.error?.message || 'Error al eliminar la cuenta. Por favor, intente nuevamente.';
            this.errorCuentas.set(mensaje);
            this.cerrarModalEliminar();
            console.error('Error al eliminar cuenta:', err);
          }
        });
      });
    }
  }

  // Navegar a la página de movimientos de la cuenta
  navegarAMovimientos(numeroCuenta: string): void {
    this.router.navigate(['/movimientos', numeroCuenta]);
  }
}
