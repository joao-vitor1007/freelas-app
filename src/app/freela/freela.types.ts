import { FuncaoFreelancer } from '../auth/auth.types';

export type TipoServico =
  | 'EVENTO_CORPORATIVO'
  | 'HAPPY_HOUR'
  | 'ALMOCO_EXECUTIVO'
  | 'JANTAR_ESPECIAL'
  | 'COBERTURA_DE_FERIAS'
  | 'TURNO_AVULSO'
  | 'CASAMENTO_FESTA';

export interface FreelaRequest {
  cargo: FuncaoFreelancer;
  quantidadeVagas: number;
  valorPorProfissional: number;
  dataServico: string;
  horarioInicio: string;
  horarioFim: string;
  endereco: string;
  tipoServico: TipoServico;
  descricao: string;
  requisitos: string | null;
}

export interface Freela extends FreelaRequest {
  id: number;
  nomeRestaurante: string;
}
