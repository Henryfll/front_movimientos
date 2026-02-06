import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Cuenta } from '../interfaces/cuenta';

@Injectable({
  providedIn: 'root',
})
export class CuentaService {
  private readonly API_URL = 'http://localhost:8080/movimientos/api/cuentas';

  constructor(private http: HttpClient) {}

  obtenerCuentasPorClienteId(clienteId: number): Observable<Cuenta[]> {
    return this.http.get<Cuenta[]>(`${this.API_URL}/findbyClientId/${clienteId}`);
  }

  crearCuenta(cuenta: Partial<Cuenta>): Observable<Cuenta> {
    return this.http.post<Cuenta>(this.API_URL, cuenta);
  }

  eliminarCuenta(numeroCuenta: string): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${numeroCuenta}`);
  }

  obtenerCuentaPorNumero(numeroCuenta: string): Observable<Cuenta> {
    return this.http.get<Cuenta>(`${this.API_URL}/${numeroCuenta}`);
  }
}
