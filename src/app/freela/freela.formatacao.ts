const formatoMoeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function formatarValor(valor: number): string {
  return formatoMoeda.format(valor);
}

// A API manda a data como "2026-12-17"; criar a data com horário evita o recuo de fuso.
export function formatarData(data: string): string {
  return new Date(`${data}T00:00:00`).toLocaleDateString('pt-BR');
}

// A API manda o horário como "18:00:00"; a tela mostra só horas e minutos.
export function formatarHorario(horario: string): string {
  return horario.slice(0, 5);
}
