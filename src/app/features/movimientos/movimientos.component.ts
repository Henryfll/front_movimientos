import { Component, OnInit, signal, inject, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CuentaService } from '../cuentas/services/cuenta';
import { MovimientoService, NuevoMovimiento } from './services/movimiento';
import { Cuenta } from '../cuentas/interfaces/cuenta';
import { Movimiento } from './interfaces/movimiento';

@Component({
  selector: 'app-movimientos',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './movimientos.component.html',
  styleUrl: './movimientos.component.css'
})
export class MovimientosComponent implements OnInit {
  private cuentaService = inject(CuentaService);
  private movimientoService = inject(MovimientoService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private ngZone = inject(NgZone);
  private fb = inject(FormBuilder);

  // Signals para datos de la cuenta
  loadingCuenta = signal<boolean>(true);
  errorCuenta = signal<string>('');
  cuenta = signal<Cuenta | null>(null);

  // Signals para movimientos
  loadingMovimientos = signal<boolean>(false);
  errorMovimientos = signal<string>('');
  movimientos = signal<Movimiento[]>([]);

  // Signals para modal y formulario
  mostrarModal = signal<boolean>(false);
  loadingGuardar = signal<boolean>(false);
  errorGuardar = signal<string>('');
  exitoGuardar = signal<string>('');

  // Formulario reactivo
  movimientoForm!: FormGroup;

  // Número de cuenta actual
  numeroCuentaActual: string = '';

  ngOnInit(): void {
    this.inicializarFormulario();
    this.obtenerNumeroCuentaDeRuta();
  }

  private inicializarFormulario(): void {
    this.movimientoForm = this.fb.group({
      numeroCuenta: ['', Validators.required],
      tipoMovimiento: ['', Validators.required],
      valor: ['', [Validators.required]]
    });
  }

  private obtenerNumeroCuentaDeRuta(): void {
    const numeroCuentaParam = this.route.snapshot.paramMap.get('numeroCuenta');
    if (numeroCuentaParam) {
      this.numeroCuentaActual = numeroCuentaParam;
      this.movimientoForm.patchValue({ numeroCuenta: numeroCuentaParam });
      this.cargarDatosCuenta(numeroCuentaParam);
      this.cargarMovimientos(numeroCuentaParam);
    } else {
      this.errorCuenta.set('No se encontró el número de cuenta.');
      this.loadingCuenta.set(false);
    }
  }

  private cargarDatosCuenta(numeroCuenta: string): void {
    this.ngZone.run(() => {
      this.loadingCuenta.set(true);
      this.errorCuenta.set('');

      this.cuentaService.obtenerCuentaPorNumero(numeroCuenta).subscribe({
        next: (response) => {
          this.cuenta.set(response);
          this.loadingCuenta.set(false);
        },
        error: (err) => {
          this.errorCuenta.set('Error al cargar los datos de la cuenta.');
          this.loadingCuenta.set(false);
          console.error('Error:', err);
        }
      });
    });
  }

  private cargarMovimientos(numeroCuenta: string): void {
    this.ngZone.run(() => {
      this.loadingMovimientos.set(true);
      this.errorMovimientos.set('');

      this.movimientoService.obtenerMovimientosPorCuenta(numeroCuenta).subscribe({
        next: (response) => {
          this.movimientos.set(response);
          this.loadingMovimientos.set(false);
        },
        error: (err) => {
          this.errorMovimientos.set('Error al cargar los movimientos.');
          this.loadingMovimientos.set(false);
          console.error('Error:', err);
        }
      });
    });
  }

  // Métodos para el modal
  abrirModal(): void {
    this.ngZone.run(() => {
      this.mostrarModal.set(true);
      this.errorGuardar.set('');
      this.exitoGuardar.set('');
      this.movimientoForm.patchValue({ numeroCuenta: this.numeroCuentaActual });
      this.movimientoForm.get('numeroCuenta')?.disable();
    });
  }

  cerrarModal(): void {
    this.ngZone.run(() => {
      this.mostrarModal.set(false);
      this.movimientoForm.reset();
      this.movimientoForm.get('numeroCuenta')?.enable();
    });
  }

  // Getters para el formulario
  get numeroCuentaControl() {
    return this.movimientoForm.get('numeroCuenta');
  }

  get tipoMovimientoControl() {
    return this.movimientoForm.get('tipoMovimiento');
  }

  get valorControl() {
    return this.movimientoForm.get('valor');
  }

  // Guardar movimiento
  guardarMovimiento(): void {
    if (this.movimientoForm.invalid) {
      this.movimientoForm.markAllAsTouched();
      return;
    }

    this.ngZone.run(() => {
      this.loadingGuardar.set(true);
      this.errorGuardar.set('');
      this.exitoGuardar.set('');
    });

    const formValue = this.movimientoForm.getRawValue();

    // El valor se envía tal como lo ingresa el usuario (el backend maneja la lógica de signos)
    const nuevoMovimiento: NuevoMovimiento = {
      numeroCuenta: this.numeroCuentaActual,
      tipoMovimiento: formValue.tipoMovimiento,
      valor: formValue.valor
    };

    this.movimientoService.crearMovimiento(nuevoMovimiento).subscribe({
      next: (response) => {
        this.ngZone.run(() => {
          this.loadingGuardar.set(false);
          this.exitoGuardar.set('Movimiento registrado exitosamente.');

          // Actualizar datos
          this.cargarDatosCuenta(this.numeroCuentaActual);
          this.cargarMovimientos(this.numeroCuentaActual);

          // Cerrar modal después de un breve retraso
          setTimeout(() => {
            this.cerrarModal();
          }, 1500);
        });
      },
      error: (err) => {
        this.ngZone.run(() => {
          this.loadingGuardar.set(false);
          console.error('Error completo:', err);

          // Mostrar mensaje de error más específico
          if (err.error) {
            // Si el error es un objeto con message
            if (err.error.message) {
              this.errorGuardar.set(err.error.message);
            }
            // Si el error es un string directo
            else if (typeof err.error === 'string') {
              this.errorGuardar.set(err.error);
            }
            // Si el error tiene un array de errores (validation errors)
            else if (err.error.errors && Array.isArray(err.error.errors)) {
              const errorMessages = err.error.errors.map((e: any) => e.message || e.defaultMessage || JSON.stringify(e)).join(', ');
              this.errorGuardar.set(errorMessages || 'Error de validación en los campos.');
            }
            // Si el error es un objeto sin message, mostrar como JSON
            else if (typeof err.error === 'object') {
              this.errorGuardar.set(JSON.stringify(err.error));
            }
          } else if (err.status === 400) {
            this.errorGuardar.set('Error de validación. Verifique los datos ingresados. status: 400');
          } else if (err.status === 404) {
            this.errorGuardar.set('La cuenta no existe.');
          } else if (err.status === 500) {
            this.errorGuardar.set('Error del servidor. Intente más tarde.');
          } else {
            this.errorGuardar.set(`Error al guardar el movimiento. Código: ${err.status}`);
          }
        });
      }
    });
  }

  // Getters para datos de la cuenta
  getNumeroCuenta(): string {
    const c = this.cuenta();
    return c ? c.numeroCuenta : '';
  }

  getTipoCuenta(): string {
    const c = this.cuenta();
    return c ? c.tipoCuenta : '';
  }

  getSaldo(): number {
    const c = this.cuenta();
    return c ? c.saldo : 0;
  }

  getEstado(): boolean {
    const c = this.cuenta();
    return c ? c.estado : false;
  }

  getClienteNombre(): string {
    const c = this.cuenta();
    return c ? c.clienteNombre || '' : '';
  }

  getFechaCreacion(): string {
    const c = this.cuenta();
    return c ? c.fechaCreacion || '' : '';
  }

  // Getters para movimientos
  getMovimientos(): Movimiento[] {
    return this.movimientos();
  }

  tieneMovimientos(): boolean {
    return this.movimientos().length > 0;
  }

  getLoadingMovimientos(): boolean {
    return this.loadingMovimientos();
  }

  getErrorMovimientos(): string {
    return this.errorMovimientos();
  }

  // Verificar si es movimiento de entrada o salida
  esMovimientoEntrada(tipo: string): boolean {
    return tipo?.toUpperCase() === 'DEPOSITO' || tipo?.toUpperCase() === 'CREDITO';
  }
}
