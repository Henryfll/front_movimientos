import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Reporte, ReportePdfResponse } from '../interfaces/reporte';

@Injectable({
  providedIn: 'root',
})
export class ReportesService {
  private readonly API_URL = 'http://localhost:8080/movimientos/api/reportes';

  constructor(private http: HttpClient) {}

  obtenerReporte(clienteId: number, fechaInicio: string, fechaFin: string): Observable<Reporte> {
    let params = new HttpParams()
      .set('clienteId', clienteId.toString())
      .set('fechaInicio', fechaInicio)
      .set('fechaFin', fechaFin);

    return this.http.get<Reporte>(this.API_URL, { params });
  }

  obtenerReportePdf(clienteId: number, fechaInicio: string, fechaFin: string): Observable<ReportePdfResponse> {
    let params = new HttpParams()
      .set('clienteId', clienteId.toString())
      .set('fechaInicio', fechaInicio)
      .set('fechaFin', fechaFin);

    return this.http.get<ReportePdfResponse>(`${this.API_URL}/pdf`, { params });
  }
}
