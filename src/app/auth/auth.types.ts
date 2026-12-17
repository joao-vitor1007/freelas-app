export type Perfil = 'FREELANCER' | 'RESTAURANTE';

export interface LoginRequest {
  email: string;
  senha: string;
  perfil: Perfil;
}

export interface LoginResponse {
  token: string;
  tipo: string;
  expiraEmSegundos: number;
  nome: string;
  perfil: Perfil;
}

export type FuncaoFreelancer =
  | 'GARCOM'
  | 'COZINHEIRO'
  | 'AUXILIAR_DE_COZINHA'
  | 'CHAPEIRO'
  | 'PIZZAIOLO'
  | 'BARMAN'
  | 'ATENDENTE'
  | 'ENTREGADOR'
  | 'OUTRA';

export type TipoRestaurante =
  | 'LANCHONETE'
  | 'HAMBURGUERIA'
  | 'PIZZARIA'
  | 'RESTAURANTE'
  | 'CAFETERIA'
  | 'PADARIA'
  | 'BAR'
  | 'SORVETERIA'
  | 'CHURRASCARIA'
  | 'OUTRO';

interface CadastroBaseRequest {
  nome: string;
  email: string;
  senha: string;
  telefone: string;
}

export interface CadastroFreelancerRequest extends CadastroBaseRequest {
  cpf: string;
  funcao: FuncaoFreelancer;
}

export interface CadastroRestauranteRequest extends CadastroBaseRequest {
  cnpj: string;
  endereco: string;
  tipo: TipoRestaurante;
}

export interface UsuarioResponse {
  id: number;
  nome: string;
  email: string;
  perfil: Perfil;
}
