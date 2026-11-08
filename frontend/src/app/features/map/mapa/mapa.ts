import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  inject,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import * as L from 'leaflet';
import { AuthService } from '../../../core/services/auth.service';
import { AvistamentoService } from '../../../core/services/avistamento.service';
import {
  AvistamentoResponse,
  COR_STATUS,
  LABEL_STATUS,
} from '../../../core/models/avistamento.model';
import { configureLeafletDefaultIcon } from '../../../shared/leaflet-icon.config';

configureLeafletDefaultIcon();

const CENTRO_PADRAO: [number, number] = [-14.235, -51.9253];

@Component({
  selector: 'app-mapa',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './mapa.html',
  styleUrl: './mapa.css',
})
export class Mapa implements AfterViewInit, OnDestroy {
  @ViewChild('mapContainer') mapContainer!: ElementRef<HTMLDivElement>;

  private avistamentoService = inject(AvistamentoService);
  private authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);
  private map: L.Map | null = null;
  private marcadores = L.layerGroup();

  readonly labelStatus = LABEL_STATUS;
  readonly corStatus = COR_STATUS;

  loading = true;
  erro = false;
  erroAcao = '';
  avistamentos: AvistamentoResponse[] = [];

  ngAfterViewInit(): void {
    this.avistamentoService.listar().subscribe({
      next: (dados) => {
        this.avistamentos = dados;
        this.loading = false;
        this.cdr.detectChanges();
        this.initMap();
      },
      error: () => {
        this.avistamentos = [];
        this.loading = false;
        this.erro = true;
        this.cdr.detectChanges();
        this.initMap();
      },
    });
  }

  ngOnDestroy(): void {
    this.map?.remove();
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

  private initMap(): void {
    const centro: [number, number] =
      this.avistamentos.length > 0
        ? [this.avistamentos[0].latitude, this.avistamentos[0].longitude]
        : CENTRO_PADRAO;

    this.map = L.map(this.mapContainer.nativeElement).setView(
      centro,
      this.avistamentos.length > 0 ? 6 : 4
    );

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(this.map);

    this.marcadores.addTo(this.map);
    this.renderMarcadores();
  }

  private renderMarcadores(): void {
    this.marcadores.clearLayers();
    this.avistamentos.forEach((avistamento) => {
      L.marker([avistamento.latitude, avistamento.longitude])
        .bindPopup(this.criarPopup(avistamento))
        .addTo(this.marcadores);
    });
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