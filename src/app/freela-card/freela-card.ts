import { Component, input } from '@angular/core';

import { Freela } from '../freela/freela.types';
import { formatarData, formatarHorario, formatarValor } from '../freela/freela.formatacao';
import { rotuloDoCargo, rotuloDoTipoServico } from '../freela/freela.rotulos';

@Component({
  selector: 'app-freela-card',
  templateUrl: './freela-card.html',
})
export class FreelaCard {
  readonly freela = input.required<Freela>();
  readonly mostrarRestaurante = input(false);

  protected readonly rotuloDoCargo = rotuloDoCargo;
  protected readonly rotuloDoTipoServico = rotuloDoTipoServico;
  protected readonly formatarData = formatarData;
  protected readonly formatarHorario = formatarHorario;
  protected readonly formatarValor = formatarValor;
}
