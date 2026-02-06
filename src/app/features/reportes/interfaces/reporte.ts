import { Cliente } from '../../clientes/interfaces/cliente';
import { Cuenta } from '../../cuentas/interfaces/cuenta';
import { Movimiento } from '../../movimientos/interfaces/movimiento';

export interface Reporte {
  cliente: Cliente;
  fechaInicio: string;
  fechaFin: string;
  cuentas: Cuenta[];
  totalesGenerales: TotalesGenerales;
}

export interface TotalesGenerales {
  totalCreditos: number;
  totalDebitos: number;
  numeroTotalMovimientos: number;
}

export interface ReportePdfResponse {
  clienteNombre: string;
  clienteIdentificacion: string;
  fechaInicio: string;
  fechaFin: string;
  pdfBase64: string;
  nombreArchivo: string;
}
