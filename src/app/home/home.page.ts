import { CommonModule, CurrencyPipe, DecimalPipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonAccordion,
  IonAccordionGroup,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonChip,
  IonContent,
  IonFooter,
  IonGrid,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonModal,
  IonNote,
  IonProgressBar,
  IonRow,
  IonCol,
  IonTitle,
  IonToolbar,
  ToastController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { calculatorOutline, checkmarkCircleOutline, closeCircleOutline, cloudDownloadOutline, refreshOutline, saveOutline } from 'ionicons/icons';
import { DownloadService } from '../services/download.service';
import { CalculationInput, CalculationResult, MaterialCalculatorService, MaterialPrices } from '../services/material-calculator.service';

interface ChartBar {
  label: string;
  value: number;
  percent: number;
}

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CurrencyPipe,
    DecimalPipe,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonItem,
    IonLabel,
    IonInput,
    IonButton,
    IonIcon,
    IonGrid,
    IonRow,
    IonCol,
    IonList,
    IonNote,
    IonChip,
    IonProgressBar,
    IonModal,
    IonButtons,
    IonFooter,
    IonAccordion,
    IonAccordionGroup
  ]
})
export class HomePage implements OnInit {
  areaM2 = 20;
  espesorCm = 2;
  desperdicioPorcentaje = 10;
  rendimientoM2Dia = 12;
  numeroTrabajadores = 1;

  prices: MaterialPrices = {
    cemento: 35000,
    arena: 85000,
    agua: 15,
    manoObraM2: 18000
  };

  result: CalculationResult | null = null;
  chartBars: ChartBar[] = [];
  isModalOpen = false;
  pricesLoadedFromApi = false;

  constructor(
    private readonly calculator: MaterialCalculatorService,
    private readonly downloader: DownloadService,
    private readonly toastController: ToastController
  ) {
    addIcons({ calculatorOutline, checkmarkCircleOutline, closeCircleOutline, cloudDownloadOutline, refreshOutline, saveOutline });
  }

  ngOnInit(): void {
    this.loadPrices();
  }

  loadPrices(): void {
    this.calculator.getPricesFromApi().subscribe(prices => {
      this.prices = prices;
      this.pricesLoadedFromApi = true;
    });
  }

  calculateAndOpenModal(): void {
    const input = this.buildInput();
    this.result = this.calculator.calculate(input);
    this.buildChart();
    this.isModalOpen = true;
  }

  confirmCalculation(): void {
    this.isModalOpen = false;
    this.presentToast('Calculo confirmado correctamente.');
  }

  cancelCalculation(): void {
    this.result = null;
    this.chartBars = [];
    this.isModalOpen = false;
    this.presentToast('Calculo cancelado.');
  }

  async saveCalculationZip(): Promise<void> {
    if (!this.result) return;
    await this.downloader.downloadCalculationZip(this.buildInput(), this.result);
    this.presentToast('Archivo ZIP generado y descargado.');
  }

  setModalOpen(open: boolean): void {
    this.isModalOpen = open;
  }

  private buildInput(): CalculationInput {
    return {
      areaM2: Number(this.areaM2) || 0,
      espesorCm: Number(this.espesorCm) || 0,
      desperdicioPorcentaje: Number(this.desperdicioPorcentaje) || 0,
      rendimientoM2Dia: Number(this.rendimientoM2Dia) || 1,
      numeroTrabajadores: Number(this.numeroTrabajadores) || 1,
      precios: this.prices
    };
  }

  private buildChart(): void {
    if (!this.result) return;
    const values = [
      { label: 'Cemento', value: this.result.costoCemento },
      { label: 'Arena', value: this.result.costoArena },
      { label: 'Agua', value: this.result.costoAgua },
      { label: 'Mano de obra', value: this.result.costoManoObra }
    ];
    const max = Math.max(...values.map(item => item.value), 1);
    this.chartBars = values.map(item => ({ ...item, percent: Math.round((item.value / max) * 100) }));
  }

  private async presentToast(message: string): Promise<void> {
    const toast = await this.toastController.create({ message, duration: 1800, position: 'bottom' });
    await toast.present();
  }
}
