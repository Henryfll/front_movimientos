import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PaginacionCliente } from '../interfaces/paginacion.cliente';
import { Cliente } from '../interfaces/cliente';

@Injectable({
  providedIn: 'root',
})
export class Clientes {
  private readonly API_URL = 'http://localhost:8080/movimientos/api/clientes';

  constructor(private http: HttpClient) {}

  obtenerClientes(pagina: number = 0, tamanio: number = 10): Observable<PaginacionCliente> {
    const params = {
      pagina: pagina.toString(),
      tamanio: tamanio.toString()
    };
    return this.http.get<PaginacionCliente>(this.API_URL, { params });
  }

  crearCliente(cliente: Partial<Cliente>): Observable<Cliente> {
    return this.http.post<Cliente>(this.API_URL, cliente);
  }

  actualizarCliente(id: number, cliente: Partial<Cliente>): Observable<Cliente> {
    return this.http.put<Cliente>(`${this.API_URL}/${id}`, cliente);
  }

  eliminarCliente(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${id}`);
  }

  obtenerClientePorId(id: number): Observable<Cliente> {
    return this.http.get<Cliente>(`${this.API_URL}/${id}`);
  }
}
