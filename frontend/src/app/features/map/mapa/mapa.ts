import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  ElementRef,
  OnDestroy,
  ViewChild,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { catchError, forkJoin, of, startWith, switchMap, tap } from 'rxjs';
import * as L from 'leaflet';
import { AuthService } from '../../../core/services/auth.service';
import { AvistamentoService } from '../../../core/services/avistamento.service';
import { EspecieService } from '../../../core/services/especie.service';
import { RegiaoService } from '../../../core/services/regiao.service';
import { EspecieResponse } from '../../../core/models/especie.model';
import { RegiaoResponse } from '../../../core/models/regiao.model';
import {
  AvistamentoResponse,
  COR_STATUS,
  FiltroAvistamento,
  LABEL_STATUS,
  StatusAvistamento,
} from '../../../core/models/avistamento.model';
import { configureLeafletDefaultIcon } from '../../../shared/leaflet-icon.config';

configureLeafletDefaultIcon();

const CENTRO_PADRAO: [number, number] = [-14.235, -51.9253];

@Component({
  selector: 'app-mapa',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './mapa.html',
  styleUrl: './mapa.css',
})
export class Mapa implements AfterViewInit, OnDestroy {
  @ViewChild('mapContainer') mapContainer!: ElementRef<HTMLDivElement>;

  private fb = inject(FormBuilder);
  private avistamentoService = inject(AvistamentoService);
  private especieService = inject(EspecieService);
  private regiaoService = inject(RegiaoService);
  private authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);
  private destroyRef = inject(DestroyRef);
  private map: L.Map | null = null;
  private marcadores = L.layerGroup();

  readonly labelStatus = LABEL_STATUS;
  readonly corStatus = COR_STATUS;
  readonly statusOpcoes = Object.keys(LABEL_STATUS) as StatusAvistamento[];

  especies: EspecieResponse[] = [];
  regioes: RegiaoResponse[] = [];

  loading = true;
  erro = false;
  erroAcao = '';
  avistamentos: AvistamentoResponse[] = [];

  filtros = this.fb.group({
    especieId: [''],
    regiaoId: [''],
    status: [''],
  });

  ngAfterViewInit(): void {
    this.initMap();

    forkJoin({
      especies: this.especieService.listar(),
      regioes: this.regiaoService.listar(),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ especies, regioes }) => {
          this.especies = especies;
          this.regioes = regioes;
          this.cdr.detectChanges();
        },
        // se falhar, os filtros ficam só com "Todas"
        error: () => {},
      });

    this.filtros.valueChanges
      .pipe(
        startWith(null),
        tap(() => {
          this.loading = true;
          this.erro = false;
          this.erroAcao = '';
        }),
        switchMap(() =>
          this.avistamentoService.listar(this.filtroAtual()).pipe(
            catchError(() => {
              this.erro = true;
              return of([] as AvistamentoResponse[]);
            })
          )
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((dados) => {
        this.avistamentos = dados;
        this.loading = false;
        this.renderMarcadores();
        this.ajustarVisao();
        this.cdr.detectChanges();
      });
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }

  limparFiltros(): void {
    this.filtros.reset({ especieId: '', regiaoId: '', status: '' });
  }

  formatarData(dataHora: string): string {
    return new Date(dataHora).toLocaleString('pt-BR');
  }

  podeEditar(avistamento: AvistamentoResponse): boolean {
    const ehAutor = avistamento.usuarioEmail === this.authService.getUser()?.email;
    return ehAutor && avistamento.status === 'PENDENTE';
  }

  podeExcluir(avistamento: AvistamentoResponse): boolean {
    return this.authService.hasRole('ADMIN') || this.podeEditar(avistamento);
  }

  excluir(avistamento: AvistamentoResponse): void {
    if (!confirm(`Excluir o avistamento de "${avistamento.especieNomePopular}"?`)) return;

    this.erroAcao = '';
    this.avistamentoService.excluir(avistamento.id).subscribe({
      next: () => {
        this.avistamentos = this.avistamentos.filter((a) => a.id !== avistamento.id);
        this.renderMarcadores();
        this.cdr.detectChanges();
      },
      error: () => {
        this.erroAcao = 'Não foi possível excluir o avistamento.';
        this.cdr.detectChanges();
      },
    });
  }

  private filtroAtual(): FiltroAvistamento {
    const { especieId, regiaoId, status } = this.filtros.getRawValue();
    return {
      especieId: especieId ? Number(especieId) : undefined,
      regiaoId: regiaoId ? Number(regiaoId) : undefined,
      status: status ? (status as StatusAvistamento) : undefined,
    };
  }

  private initMap(): void {
    this.map = L.map(this.mapContainer.nativeElement).setView(CENTRO_PADRAO, 4);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(this.map);

    this.marcadores.addTo(this.map);
  }

  private renderMarcadores(): void {
    this.marcadores.clearLayers();
    this.avistamentos.forEach((avistamento) => {
      L.marker([avistamento.latitude, avistamento.longitude])
        .bindPopup(this.criarPopup(avistamento))
        .addTo(this.marcadores);
    });
  }

  private ajustarVisao(): void {
    if (!this.map) return;

    if (this.avistamentos.length === 0) {
      this.map.setView(CENTRO_PADRAO, 4);
      return;
    }

    const bounds = L.latLngBounds(
      this.avistamentos.map((a) => [a.latitude, a.longitude] as L.LatLngTuple)
    );
    this.map.fitBounds(bounds, { padding: [40, 40], maxZoom: 12 });
  }

  // textContent trata tudo como texto puro: nada vindo da API vira HTML
  private criarPopup(avistamento: AvistamentoResponse): HTMLElement {
    const container = document.createElement('div');
    container.style.cssText = 'font-size:0.875rem;display:flex;flex-direction:column;gap:4px;';

    const titulo = document.createElement('strong');
    titulo.textContent = avistamento.especieNomePopular;

    const local = document.createElement('span');
    local.textContent = `${avistamento.regiaoNome} — ${avistamento.regiaoCidade}`;

    const data = document.createElement('span');
    data.textContent = this.formatarData(avistamento.dataHora);

    const status = document.createElement('span');
    status.textContent = LABEL_STATUS[avistamento.status];
    status.style.fontWeight = '500';

    container.append(titulo, local, data, status);
    return container;
  }
}