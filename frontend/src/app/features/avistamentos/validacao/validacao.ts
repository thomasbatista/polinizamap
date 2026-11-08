import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AvistamentoService } from '../../../core/services/avistamento.service';
import { AvistamentoResponse, StatusAvistamento } from '../../../core/models/avistamento.model';

@Component({
  selector: 'app-validacao',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './validacao.html',
  styleUrl: './validacao.css',
})
export class Validacao {
  private avistamentoService = inject(AvistamentoService);
  private cdr = inject(ChangeDetectorRef);

  avistamentos: AvistamentoResponse[] = [];
  loading = true;

  // notas de validação digitadas, uma por avistamento (chave = id)
  notas: Record<number, string> = {};
  // controla qual card está enviando, pra desabilitar só os botões dele
  enviandoId: number | null = null;

  constructor() {
    this.recarregar();
  }

  recarregar(): void {
    this.loading = true;
    this.avistamentoService.listar({ status: 'PENDENTE' }).subscribe({
      next: (dados) => {
        this.avistamentos = dados;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.avistamentos = [];
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  formatarData(dataHora: string): string {
    return new Date(dataHora).toLocaleString('pt-BR');
  }

  validar(avistamento: AvistamentoResponse, status: StatusAvistamento): void {
    this.enviandoId = avistamento.id;
    const notaValidacao = this.notas[avistamento.id] || undefined;

    this.avistamentoService.validar(avistamento.id, { status, notaValidacao }).subscribe({
      next: () => {
        this.enviandoId = null;
        this.recarregar();
      },
      error: () => {
        this.enviandoId = null;
        this.cdr.detectChanges();
      },
    });
  }
}