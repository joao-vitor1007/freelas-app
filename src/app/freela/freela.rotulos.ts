import { FuncaoFreelancer } from '../auth/auth.types';
import { TipoServico } from './freela.types';

export const CARGOS: { valor: FuncaoFreelancer; rotulo: string }[] = [
  { valor: 'GARCOM', rotulo: 'Garçom' },
  { valor: 'COZINHEIRO', rotulo: 'Cozinheiro' },
  { valor: 'AUXILIAR_DE_COZINHA', rotulo: 'Auxiliar de cozinha' },
  { valor: 'CHAPEIRO', rotulo: 'Chapeiro' },
  { valor: 'PIZZAIOLO', rotulo: 'Pizzaiolo' },
  { valor: 'BARMAN', rotulo: 'Barman' },
  { valor: 'ATENDENTE', rotulo: 'Atendente' },
  { valor: 'ENTREGADOR', rotulo: 'Entregador' },
  { valor: 'OUTRA', rotulo: 'Outra' },
];

export const TIPOS_SERVICO: { valor: TipoServico; rotulo: string }[] = [
  { valor: 'EVENTO_CORPORATIVO', rotulo: 'Evento corporativo' },
  { valor: 'HAPPY_HOUR', rotulo: 'Happy hour' },
  { valor: 'ALMOCO_EXECUTIVO', rotulo: 'Almoço executivo' },
  { valor: 'JANTAR_ESPECIAL', rotulo: 'Jantar especial' },
  { valor: 'COBERTURA_DE_FERIAS', rotulo: 'Cobertura de férias' },
  { valor: 'TURNO_AVULSO', rotulo: 'Turno avulso' },
  { valor: 'CASAMENTO_FESTA', rotulo: 'Casamento / Festa' },
];

export function rotuloDoCargo(cargo: FuncaoFreelancer): string {
  return CARGOS.find((item) => item.valor === cargo)?.rotulo ?? cargo;
}

export function rotuloDoTipoServico(tipo: TipoServico): string {
  return TIPOS_SERVICO.find((item) => item.valor === tipo)?.rotulo ?? tipo;
}
