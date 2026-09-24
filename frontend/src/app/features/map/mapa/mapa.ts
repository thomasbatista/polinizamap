import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, OnDestroy, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import * as L from 'leaflet';
import { AvistamentoService } from '../../../core/services/avistamento.service';
import { AvistamentoResponse, LABEL_STATUS } from '../../../core/models/avistamento.model';

const CENTRO_PADRAO: [number, number] = [-14.235, -51.9253];

const iconDefault = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});
L.Marker.prototype.options.icon = iconDefault;

@Component({
  selector: 'app-mapa',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './mapa.html',
  styleUrl: './mapa.css',
})
export class Mapa implements AfterViewInit, OnDestroy {
  @ViewChild('mapContainer') mapContainer!: ElementRef<HTMLDivElement>;

  private avistamentoService = inject(AvistamentoService);
  private cdr = inject(ChangeDetectorRef);
  private map: L.Map | null = null;

  loading = true;
  avistamentos: AvistamentoResponse[] = [];

  ngAfterViewInit(): void {
    this.avistamentoService.listar().subscribe({
      next: (dados) => {
        this.avistamentos = dados;
        this.loading = false;
        this.cdr.detectChanges(); 
        this.initMap();
      },
      error: (err) => {
        this.loading = false;
        this.avistamentos = [];
        this.cdr.detectChanges(); 
        this.initMap();
      },
    });
  }

  ngOnDestroy(): void {
    this.map?.remove();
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
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(this.map);

    this.avistamentos.forEach((avistamento) => {
      const popupHtml = `
        <div style="font-size: 0.875rem; display: flex; flex-direction: column; gap: 4px;">
          <span style="font-weight: 600;">${avistamento.especieNomePopular}</span>
          <span>${avistamento.regiaoNome} — ${avistamento.regiaoCidade}</span>
          <span>${new Date(avistamento.dataHora).toLocaleString('pt-BR')}</span>
          <span style="font-weight: 500;">${LABEL_STATUS[avistamento.status]}</span>
        </div>
      `;

      L.marker([avistamento.latitude, avistamento.longitude])
        .addTo(this.map!)
        .bindPopup(popupHtml);
    });
  }
}