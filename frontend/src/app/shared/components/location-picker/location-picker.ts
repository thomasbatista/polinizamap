import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import * as L from 'leaflet';
import { configureLeafletDefaultIcon } from '../../leaflet-icon.config';

configureLeafletDefaultIcon();

const CENTRO_PADRAO: [number, number] = [-14.235, -51.9253];

@Component({
  selector: 'app-location-picker',
  standalone: true,
  imports: [],
  templateUrl: './location-picker.html',
  styleUrl: './location-picker.css',
})
export class LocationPicker implements AfterViewInit, OnChanges, OnDestroy {
  @ViewChild('pickerContainer') pickerContainer!: ElementRef<HTMLDivElement>;

  @Input() latitude: number | null = null;
  @Input() longitude: number | null = null;
  @Output() selecionar = new EventEmitter<{ latitude: number; longitude: number }>();

  private map: L.Map | null = null;
  private marker: L.Marker | null = null;

  ngAfterViewInit(): void {
    const posicaoInicial: [number, number] =
      this.latitude !== null && this.longitude !== null
        ? [this.latitude, this.longitude]
        : CENTRO_PADRAO;

    this.map = L.map(this.pickerContainer.nativeElement).setView(
      posicaoInicial,
      this.latitude !== null ? 13 : 4
    );

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(this.map);

    this.map.on('click', (e: L.LeafletMouseEvent) => {
      this.selecionar.emit({ latitude: e.latlng.lat, longitude: e.latlng.lng });
    });

    if (this.latitude !== null && this.longitude !== null) {
      this.marker = L.marker([this.latitude, this.longitude]).addTo(this.map);
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.map) return;

    if (changes['latitude'] || changes['longitude']) {
      if (this.latitude !== null && this.longitude !== null) {
        const posicao: [number, number] = [this.latitude, this.longitude];

        if (this.marker) {
          this.marker.setLatLng(posicao);
        } else {
          this.marker = L.marker(posicao).addTo(this.map);
        }

        this.map.setView(posicao, 13);
      }
    }
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }
}