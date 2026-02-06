import { Paginacion } from "../../../shared/models/paginacion";
import { Movimiento } from "./movimiento";

export interface PaginacionMovimiento extends Paginacion{
  content:Movimiento[];
}
