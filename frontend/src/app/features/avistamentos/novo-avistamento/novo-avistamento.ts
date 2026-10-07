import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { EspecieService } from '../../../core/services/especie.service';
import { RegiaoService } from '../../../core/services/regiao.service';
import { AvistamentoService } from '../../../core/services/avistamento.service';
import { EspecieResponse } from '../../../core/models/especie.model';
import { RegiaoResponse } from '../../../core/models/regiao.model';
import { LocationPicker } from '../../../shared/components/location-picker/location-picker';

function agoraParaInputDatetime(): string {
  const agora = new Date(Date.now() - new Date().getTimezoneOffset() * 60000);
  return agora.toISOString().slice(0, 16);
}

@Component({
  selector: 'app-novo-avistamento',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LocationPicker],
  templateUrl: './novo-avistamento.html',
  styleUrl: './novo-avistamento.css',
})
export class NovoAvistamento {
  private fb = inject(FormBuilder);
  private especieService = inject(EspecieService);
  private regiaoService = inject(RegiaoService);
  private avistamentoService = inject(AvistamentoService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  especies: EspecieResponse[] = [];
  regioes: RegiaoResponse[] = [];
  carregandoDropdowns = true;

  enviando = false;
  errorMessage = '';
  agoraMax = agoraParaInputDatetime();

  latitude: number | null = null;
  longitude: number | null = null;

  form = this.fb.group({
    especieId: ['', Validators.required],
    regiaoId: ['', Validators.required],
    dataHora: [agoraParaInputDatetime(), Validators.required],
    descricao: [''],
  });

  constructor() {
    forkJoin({
      especies: this.especieService.listar(),
      regioes: this.regiaoService.listar(),
    }).subscribe(({ especies, regioes }) => {
      this.especies = especies;
      this.regioes = regioes;
      this.carregandoDropdowns = false;
      this.cdr.detectChanges();
    });
  }

  onSelecionarLocal(coords: { latitude: number; longitude: number }): void {
    this.latitude = coords.latitude;
    this.longitude = coords.longitude;
  }

  onSubmit(): void {
    this.errorMessage = '';

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (this.latitude === null || this.longitude === null) {
      this.errorMessage = 'Clique no mapa para marcar o local do avistamento.';
      return;
    }

    this.enviando = true;

    const { especieId, regiaoId, dataHora, descricao } = this.form.getRawValue();
    const dataHoraFormatada = dataHora!.length === 16 ? `${dataHora}:00` : dataHora!;

    this.avistamentoService
      .criar({
        especieId: Number(especieId),
        regiaoId: Number(regiaoId),
        latitude: this.latitude,
        longitude: this.longitude,
        descricao: descricao ?? '',
        dataHora: dataHoraFormatada,
      })
      .subscribe({
        next: () => {
          this.enviando = false;
          this.router.navigate(['/mapa']);
        },
        error: () => {
          this.enviando = false;
          this.errorMessage = 'Erro ao registrar avistamento. Tente novamente.';
        },
      });
  }
}