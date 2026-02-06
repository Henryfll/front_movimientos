import { Paginacion } from "../../../shared/models/paginacion";
import { Cuenta } from "./cuenta";

export interface PaginacionCuenta extends Paginacion{
  content:Cuenta[];
}
