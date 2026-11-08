import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RegiaoService } from '../../../core/services/regiao.service';
import { RegiaoRequest, RegiaoResponse } from '../../../core/models/regiao.model';

@Component({
  selector: 'app-regioes-admin',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './regioes-admin.html',
  styleUrl: './regioes-admin.css',
})
export class RegioesAdmin {
  private fb = inject(FormBuilder);
  private regiaoService = inject(RegiaoService);
  private cdr = inject(ChangeDetectorRef);

  regioes: RegiaoResponse[] = [];
  loading = true;
  erroLista = false;
  enviando = false;
  editandoId: number | null = null;
  mensagemErro = '';
  mensagemSucesso = '';

  form = this.fb.group({
    nome: ['', [Validators.required, Validators.pattern(/\S/)]],
    cidade: ['', [Validators.required, Validators.pattern(/\S/)]],
    estado: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(2)]],
  });

  constructor() {
    this.carregar();
  }

  carregar(): void {
    this.loading = true;
    this.erroLista = false;
    this.regiaoService.listar().subscribe({
      next: (dados) => {
        this.regioes = dados;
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

  editar(regiao: RegiaoResponse): void {
    this.limparMensagens();
    this.editandoId = regiao.id;
    this.form.patchValue({
      nome: regiao.nome,
      cidade: regiao.cidade,
      estado: regiao.estado,
    });
    setTimeout(() => document.getElementById('nome')?.focus());
  }

  cancelar(): void {
    this.editandoId = null;
    this.form.reset({ nome: '', cidade: '', estado: '' });
  }

  salvar(): void {
    this.limparMensagens();

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const request: RegiaoRequest = {
      nome: raw.nome!.trim(),
      cidade: raw.cidade!.trim(),
      estado: raw.estado!.trim().toUpperCase(),
    };

    const editando = this.editandoId !== null;
    this.enviando = true;

    const chamada = editando
      ? this.regiaoService.atualizar(this.editandoId!, request)
      : this.regiaoService.criar(request);

    chamada.subscribe({
      next: () => {
        this.enviando = false;
        this.mensagemSucesso = editando ? 'Região atualizada.' : 'Região cadastrada.';
        this.cancelar();
        this.carregar();
      },
      error: (err: HttpErrorResponse) => {
        this.enviando = false;
        this.mensagemErro = this.mensagemDoErro(err, 'Não foi possível salvar a região.');
        this.cdr.detectChanges();
      },
    });
  }

  excluir(regiao: RegiaoResponse): void {
    if (!confirm(`Excluir a região "${regiao.nome}"?`)) return;

    this.limparMensagens();
    this.regiaoService.excluir(regiao.id).subscribe({
      next: () => {
        if (this.editandoId === regiao.id) this.cancelar();
        this.mensagemSucesso = 'Região excluída.';
        this.carregar();
      },
      error: (err: HttpErrorResponse) => {
        this.mensagemErro = this.mensagemDoErro(err, 'Não foi possível excluir a região.');
        this.cdr.detectChanges();
      },
    });
  }

  private limparMensagens(): void {
    this.mensagemErro = '';
    this.mensagemSucesso = '';
  }

  private mensagemDoErro(err: HttpErrorResponse, padrao: string): string {
    const corpo = err.error;
    if (Array.isArray(corpo?.errors) && corpo.errors.length > 0) {
      return corpo.errors.join(' ');
    }
    return corpo?.message ?? padrao;
  }
}