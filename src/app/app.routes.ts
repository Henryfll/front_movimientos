import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'clientes',
    pathMatch: 'full'
  },
  {
    path: 'clientes',
    loadComponent: () => import('./features/clientes/clientes.component').then(m => m.ClientesComponent)
  },
  {
    path: 'cuentas/:id',
    loadComponent: () => import('./features/cuentas/cuentas.component').then(m => m.CuentasComponent)
  },
  {
    path: 'movimientos/:numeroCuenta',
    loadComponent: () => import('./features/movimientos/movimientos.component').then(m => m.MovimientosComponent)
  },
  {
    path: 'reportes/:clienteId',
    loadComponent: () => import('./features/reportes/reportes.component').then(m => m.ReportesComponent)
  },
  {
    path: '**',
    redirectTo: 'clientes'
  }
];
