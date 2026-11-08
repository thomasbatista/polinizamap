import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { EspecieService } from '../../../core/services/especie.service';
import {
  EspecieRequest,
  EspecieResponse,
  LABEL_CONSERVACAO,
  StatusConservacao,
} from '../../../core/models/especie.model';

@Component({
  selector: 'app-especies-admin',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './especies-admin.html',
  styleUrl: './especies-admin.css',
})
export class EspeciesAdmin {
  private fb = inject(FormBuilder);
  private especieService = inject(EspecieService);
  private cdr = inject(ChangeDetectorRef);

  readonly labelConservacao = LABEL_CONSERVACAO;
  readonly statusOpcoes = Object.keys(LABEL_CONSERVACAO) as StatusConservacao[];

  especies: EspecieResponse[] = [];
  loading = true;
  erroLista = false;
  enviando = false;
  editandoId: number | null = null;
  mensagemErro = '';
  mensagemSucesso = '';

  form = this.fb.group({
    nomePopular: ['', [Validators.required, Validators.pattern(/\S/)]],
    nomeCientifico: ['', [Validators.required, Validators.pattern(/\S/)]],
    statusConservacao: ['', Validators.required],
  });

  constructor() {
    this.carregar();
  }

  carregar(): void {
    this.loading = true;
    this.erroLista = false;
    this.especieService.listar().subscribe({
      next: (dados) => {
        this.especies = dados;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.erroLista = true;
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  editar(especie: EspecieResponse): void {
    this.limparMensagens();
    this.editandoId = especie.id;
    this.form.patchValue({
      nomePopular: especie.nomePopular,
      nomeCientifico: especie.nomeCientifico,
      statusConservacao: especie.statusConservacao,
    });
    setTimeout(() => document.getElementById('nomePopular')?.focus());
  }

  cancelar(): void {
    this.editandoId = null;
    this.form.reset({ nomePopular: '', nomeCientifico: '', statusConservacao: '' });
  }

  salvar(): void {
    this.limparMensagens();

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const request: EspecieRequest = {
      nomePopular: raw.nomePopular!.trim(),
      nomeCientifico: raw.nomeCientifico!.trim(),
      statusConservacao: raw.statusConservacao as StatusConservacao,
    };

    const editando = this.editandoId !== null;
    this.enviando = true;

    const chamada = editando
      ? this.especieService.atualizar(this.editandoId!, request)
      : this.especieService.criar(request);

    chamada.subscribe({
      next: () => {
        this.enviando = false;
        this.mensagemSucesso = editando ? 'Espécie atualizada.' : 'Espécie cadastrada.';
        this.cancelar();
        this.carregar();
      },
      error: (err: HttpErrorResponse) => {
        this.enviando = false;
        this.mensagemErro = this.mensagemDoErro(err, 'Não foi possível salvar a espécie.');
        this.cdr.detectChanges();
      },
    });
  }

  excluir(especie: EspecieResponse): void {
    if (!confirm(`Excluir a espécie "${especie.nomePopular}"?`)) return;

    this.limparMensagens();
    this.especieService.excluir(especie.id).subscribe({
      next: () => {
        if (this.editandoId === especie.id) this.cancelar();
        this.mensagemSucesso = 'Espécie excluída.';
        this.carregar();
      },
      error: (err: HttpErrorResponse) => {
        this.mensagemErro = this.mensagemDoErro(err, 'Não foi possível excluir a espécie.');
        this.cdr.detectChanges();
      },
    });
  }

  private limparMensagens(): void {
    this.mensagemErro = '';
    this.mensagemSucesso = '';
  }

  // usa a mensagem que o back-end devolve (erros de validação ou regra de negócio)
  private mensagemDoErro(err: HttpErrorResponse, padrao: string): string {
    const corpo = err.error;
    if (Array.isArray(corpo?.errors) && corpo.errors.length > 0) {
      return corpo.errors.join(' ');
    }
    return corpo?.message ?? padrao;
  }
}