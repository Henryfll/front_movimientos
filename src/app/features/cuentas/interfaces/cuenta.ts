import { Movimiento } from "../../movimientos/interfaces/movimiento";

export interface Cuenta{
   numeroCuenta :  string ;
       tipoCuenta :  string ;
       saldoInicial :  number;
       saldo :  number;
       estado : true;
       clienteId :  number;
       clienteNombre :  string ;
       fechaCreacion :  string;
        movimientos?: Movimiento[];
         totalCreditos?: number;
         totalDebitos?: number;
         saldoActual?:  number;
}
