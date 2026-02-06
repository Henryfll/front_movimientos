import { Paginacion } from "../../../shared/models/paginacion";
import { Cliente } from "./cliente";

export interface PaginacionCliente extends Paginacion{
  content:Cliente[];
}
