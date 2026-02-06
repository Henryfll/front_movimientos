import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Clientes } from '../clientes/services/clientes';
import { ReportesService } from './services/reportes';
import { Cliente } from '../clientes/interfaces/cliente';
import { Reporte } from './interfaces/reporte';

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reportes.component.html',
  styleUrl: './reportes.component.css'
})
export class ReportesComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private clientesService = inject(Clientes);
  private reportesService = inject(ReportesService);

  // Signals para datos del cliente
  loadingCliente = signal<boolean>(true);
  errorCliente = signal<string>('');
  cliente = signal<Cliente | null>(null);

  // Signals para el formulario de fechas
  fechaInicio = signal<string>('');
  fechaFin = signal<string>('');

  // Signals para el reporte
  loadingReporte = signal<boolean>(false);
  errorReporte = signal<string>('');
  reporte = signal<Reporte | null>(null);

  // Signal para descarga de PDF
  loadingPdf = signal<boolean>(false);
  errorPdf = signal<string>('');

  ngOnInit(): void {
    this.obtenerClienteIdDeRuta();
    this.inicializarFechas();
  }

  private inicializarFechas(): void {
    const hoy = new Date();
    const mesPasado = new Date();
    mesPasado.setMonth(hoy.getMonth() - 1);

    this.fechaInicio.set(this.formatearFecha(mesPasado));
    this.fechaFin.set(this.formatearFecha(hoy));
  }

  private formatearFecha(date: Date): string {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private obtenerClienteIdDeRuta(): void {
    const clienteIdParam = this.route.snapshot.paramMap.get('clienteId');
    if (clienteIdParam) {
      const clienteId = parseInt(clienteIdParam, 10);
      if (!isNaN(clienteId)) {
        this.cargarDatosCliente(clienteId);
      } else {
        this.errorCliente.set('ID de cliente inválido.');
        this.loadingCliente.set(false);
      }
    } else {
      this.errorCliente.set('No se encontró el ID del cliente.');
      this.loadingCliente.set(false);
    }
  }

  private cargarDatosCliente(clienteId: number): void {
    this.loadingCliente.set(true);
    this.errorCliente.set('');

    this.clientesService.obtenerClientePorId(clienteId).subscribe({
      next: (response) => {
        this.cliente.set(response);
        this.loadingCliente.set(false);
      },
      error: (err) => {
        this.loadingCliente.set(false);
        if (err.status === 404) {
          this.errorCliente.set('El cliente no fue encontrado.');
        } else if (err.status === 500) {
          this.errorCliente.set('Error del servidor. Por favor, intente más tarde.');
        } else {
          this.errorCliente.set('Error al cargar los datos del cliente.');
        }
        console.error('Error:', err);
      }
    });
  }

  // Consultar reporte
  consultarReporte(): void {
    const clienteActual = this.cliente();
    if (!clienteActual) {
      this.errorReporte.set('No hay cliente seleccionado.');
      return;
    }

    if (!this.fechaInicio() || !this.fechaFin()) {
      this.errorReporte.set('Por favor, complete las fechas de inicio y fin.');
      return;
    }

    this.loadingReporte.set(true);
    this.errorReporte.set('');

    this.reportesService.obtenerReporte(
      clienteActual.clienteId,
      this.fechaInicio(),
      this.fechaFin()
    ).subscribe({
      next: (response) => {
        this.reporte.set(response);
        this.loadingReporte.set(false);
      },
      error: (err) => {
        this.loadingReporte.set(false);
        if (err.status === 400) {
          this.errorReporte.set('Error en los parámetros de consulta.');
        } else if (err.status === 404) {
          this.errorReporte.set('No se encontraron datos para el reporte.');
        } else if (err.status === 500) {
          this.errorReporte.set('Error del servidor. Por favor, intente más tarde.');
        } else {
          this.errorReporte.set('Error al generar el reporte.');
        }
        console.error('Error:', err);
      }
    });
  }

  // Descargar reporte en PDF
  descargarPdf(): void {
    const clienteActual = this.cliente();
    if (!clienteActual) {
      this.errorPdf.set('No hay cliente seleccionado.');
      return;
    }

    if (!this.fechaInicio() || !this.fechaFin()) {
      this.errorPdf.set('Por favor, complete las fechas de inicio y fin.');
      return;
    }

    this.loadingPdf.set(true);
    this.errorPdf.set('');

    this.reportesService.obtenerReportePdf(
      clienteActual.clienteId,
      this.fechaInicio(),
      this.fechaFin()
    ).subscribe({
      next: (response) => {
        this.loadingPdf.set(false);
        try {
          this.descargarArchivo(response.pdfBase64, response.nombreArchivo);
        } catch (error) {
          this.errorPdf.set('Error al procesar el archivo PDF.');
          console.error('Error al descargar:', error);
        }
      },
      error: (err) => {
        this.loadingPdf.set(false);
        if (err.status === 400) {
          this.errorPdf.set('Error en los parámetros de consulta.');
        } else if (err.status === 404) {
          this.errorPdf.set('No se encontraron datos para el reporte.');
        } else if (err.status === 500) {
          this.errorPdf.set('Error del servidor. Por favor, intente más tarde.');
        } else if (err.status === 0) {
          this.errorPdf.set('Error de red. Verifique su conexión.');
        } else {
          this.errorPdf.set('Error al descargar el reporte.');
        }
        console.error('Error:', err);
      }
    });
  }

  private descargarArchivo(pdfBase64: string, nombreArchivo: string): void {
    try {
      // Decodificar Base64 a binario
      const byteCharacters = atob(pdfBase64);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);

      // Crear blob
      const blob = new Blob([byteArray], { type: 'application/pdf' });

      // Crear URL temporal
      const blobUrl = URL.createObjectURL(blob);

      // Crear elemento anchor
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = nombreArchivo;

      // Programar click para descarga
      document.body.appendChild(link);
      link.click();

      // Limpiar recursos
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch (error) {
      this.errorPdf.set('Error al procesar el archivo PDF. Datos inválidos.');
      console.error('Error al decodificar Base64:', error);
      throw error;
    }
  }

  // Getters para cliente
  getCliente(): Cliente | null {
    return this.cliente();
  }

  getLoadingCliente(): boolean {
    return this.loadingCliente();
  }

  getErrorCliente(): string {
    return this.errorCliente();
  }

  getNombre(): string {
    const c = this.cliente();
    return c ? c.nombre : '';
  }

  getIdentificacion(): string {
    const c = this.cliente();
    return c ? c.identificacion : '';
  }

  getGenero(): string {
    const c = this.cliente();
    return c ? c.genero || '' : '';
  }

  getEdad(): number {
    const c = this.cliente();
    return c ? c.edad : 0;
  }

  getTelefono(): string {
    const c = this.cliente();
    return c ? c.telefono : '';
  }

  getDireccion(): string {
    const c = this.cliente();
    return c ? c.direccion : '';
  }

  getEstado(): boolean {
    const c = this.cliente();
    return c ? c.estado : false;
  }

  // Getters para reporte
  getReporte(): Reporte | null {
    return this.reporte();
  }

  getLoadingReporte(): boolean {
    return this.loadingReporte();
  }

  getErrorReporte(): string {
    return this.errorReporte();
  }

  tieneReporte(): boolean {
    return this.reporte() !== null;
  }

  // Getters para PDF
  getLoadingPdf(): boolean {
    return this.loadingPdf();
  }

  getErrorPdf(): string {
    return this.errorPdf();
  }

  // Helpers para la vista
  esCredito(tipoMovimiento: string): boolean {
    return tipoMovimiento?.toUpperCase() === 'CREDITO' || tipoMovimiento?.toUpperCase() === 'DEPOSITO';
  }

  formatearFechaVista(fecha: string): string {
    if (!fecha) return '';
    const date = new Date(fecha);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}
