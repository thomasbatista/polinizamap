import { ChangeDetectorRef, Component, inject } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { EspecieService } from '../../../core/services/especie.service';
import { RegiaoService } from '../../../core/services/regiao.service';
import { AvistamentoService } from '../../../core/services/avistamento.service';
import { EspecieResponse } from '../../../core/models/especie.model';
import { RegiaoResponse } from '../../../core/models/regiao.model';
import { AvistamentoResponse } from '../../../core/models/avistamento.model';
import { LocationPicker } from '../../../shared/components/location-picker/location-picker';

function agoraParaInputDatetime(): string {
  const agora = new Date(Date.now() - new Date().getTimezoneOffset() * 60000);
  return agora.toISOString().slice(0, 16);
}

function dataNaoFuturaValidator(control: AbstractControl): ValidationErrors | null {
  const valor = control.value as string;
  if (!valor) return null;
  return new Date(valor).getTime() > Date.now() ? { dataFutura: true } : null;
}

@Component({
  selector: 'app-novo-avistamento',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LocationPicker],
  templateUrl: './novo-avistamento.html',
  styleUrl: './novo-avistamento.css',
})
export class NovoAvistamento {
  private fb = inject(FormBuilder);
  private especieService = inject(EspecieService);
  private regiaoService = inject(RegiaoService);
  private avistamentoService = inject(AvistamentoService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);

  especies: EspecieResponse[] = [];
  regioes: RegiaoResponse[] = [];
  carregandoDropdowns = true;

  // null = criando; número = editando esse avistamento
  editandoId: number | null = null;

  enviando = false;
  tentouEnviar = false;
  errorMessage = '';
  agoraMax = agoraParaInputDatetime();

  latitude: number | null = null;
  longitude: number | null = null;

  form = this.fb.group({
    especieId: ['', Validators.required],
    regiaoId: ['', Validators.required],
    dataHora: [agoraParaInputDatetime(), [Validators.required, dataNaoFuturaValidator]],
    descricao: [''],
  });

  constructor() {
    const id = this.route.snapshot.paramMap.get('id');
    this.editandoId = id ? Number(id) : null;

    forkJoin({
      especies: this.especieService.listar(),
      regioes: this.regiaoService.listar(),
      avistamento:
        this.editandoId !== null
          ? this.avistamentoService.buscarPorId(this.editandoId)
          : of(null),
    }).subscribe({
      next: ({ especies, regioes, avistamento }) => {
        this.especies = especies;
        this.regioes = regioes;
        if (avistamento) {
          this.preencher(avistamento);
        }
        this.carregandoDropdowns = false;
        this.cdr.detectChanges();
      },
      error: () => {
        // sem acesso ou inexistente: volta para o mapa
        this.router.navigate(['/mapa']);
      },
    });
  }

  private preencher(avistamento: AvistamentoResponse): void {
    this.form.patchValue({
      especieId: String(avistamento.especieId),
      regiaoId: String(avistamento.regiaoId),
      dataHora: avistamento.dataHora.slice(0, 16),
      descricao: avistamento.descricao ?? '',
    });
    this.latitude = avistamento.latitude;
    this.longitude = avistamento.longitude;
  }

  onSelecionarLocal(coords: { latitude: number; longitude: number }): void {
    this.latitude = coords.latitude;
    this.longitude = coords.longitude;
  }

  onSubmit(): void {
    this.errorMessage = '';
    this.tentouEnviar = true;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (this.latitude === null || this.longitude === null) {
      return;
    }

    this.enviando = true;

    const { especieId, regiaoId, dataHora, descricao } = this.form.getRawValue();
    const request = {
      especieId: Number(especieId),
      regiaoId: Number(regiaoId),
      latitude: this.latitude,
      longitude: this.longitude,
      descricao: descricao ?? '',
      dataHora: dataHora!.length === 16 ? `${dataHora}:00` : dataHora!,
    };

    const chamada =
      this.editandoId !== null
        ? this.avistamentoService.atualizar(this.editandoId, request)
        : this.avistamentoService.criar(request);

    chamada.subscribe({
      next: () => {
        this.enviando = false;
        this.router.navigate(['/mapa']);
      },
      error: () => {
        this.enviando = false;
        this.errorMessage = 'Erro ao salvar o avistamento. Tente novamente.';
        this.cdr.detectChanges();
      },
    });
  }
}