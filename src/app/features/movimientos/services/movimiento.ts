import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Movimiento } from '../interfaces/movimiento';

export interface NuevoMovimiento {
  numeroCuenta: string;
  tipoMovimiento: 'DEBITO' | 'CREDITO';
  valor: number;
}

@Injectable({
  providedIn: 'root',
})
export class MovimientoService {
  private readonly API_URL = 'http://localhost:8080/movimientos/api/movimientos';

  constructor(private http: HttpClient) {}

  obtenerMovimientosPorCuenta(numeroCuenta: string): Observable<Movimiento[]> {
    return this.http.get<Movimiento[]>(`${this.API_URL}/cuenta/${numeroCuenta}`);
  }

  crearMovimiento(movimiento: NuevoMovimiento): Observable<Movimiento> {
    return this.http.post<Movimiento>(this.API_URL, movimiento);
  }
}
