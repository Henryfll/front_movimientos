export interface Paginacion{
   totalPages :  number;
   totalElements :  number;
   first : boolean;
   last : boolean;
   size :  number;
   content?: any;
   number :  number;
   sort : {
     empty : boolean;
     sorted : boolean;
     unsorted : boolean
  };
   numberOfElements :  number;
   pageable : {
     offset :  number;
     sort : {
       empty : boolean;
       sorted : boolean;
       unsorted : boolean
    };
     pageNumber :  number;
     pageSize :  number;
     unpaged : boolean;
     paged : boolean
  };
   empty : boolean
}
