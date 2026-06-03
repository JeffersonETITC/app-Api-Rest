import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, map, Observable, of } from 'rxjs';
import { environment } from '../../environments/environment';

export interface PriceBookItem {
  Type?: string;
  Name?: string;
  Price?: number;
  Unit?: string;
}

export interface MaterialPrices {
  cemento: number;
  arena: number;
  agua: number;
  manoObraM2: number;
}

export interface CalculationInput {
  areaM2: number;
  espesorCm: number;
  desperdicioPorcentaje: number;
  rendimientoM2Dia: number;
  numeroTrabajadores: number;
  precios: MaterialPrices;
}

export interface CalculationResult {
  areaM2: number;
  volumenMorteroM3: number;
  cementoKg: number;
  cementoBultos: number;
  arenaM3: number;
  aguaLitros: number;
  costoCemento: number;
  costoArena: number;
  costoAgua: number;
  costoMateriales: number;
  costoManoObra: number;
  costoTotal: number;
  diasTrabajo: number;
  horasTrabajo: number;
}

@Injectable({ providedIn: 'root' })
export class MaterialCalculatorService {
  private readonly apiBaseUrl = environment.apiBaseUrl;

  private readonly defaultPrices: MaterialPrices = {
    cemento: 35000,
    arena: 85000,
    agua: 15,
    manoObraM2: 18000
  };

  constructor(private readonly http: HttpClient) {}

  getPricesFromApi(): Observable<MaterialPrices> {
    return this.http.get<PriceBookItem[]>(`${this.apiBaseUrl}/pricebook/items`).pipe(
      map(items => this.mapPriceBook(items)),
      catchError(() => of(this.defaultPrices))
    );
  }

  calculate(input: CalculationInput): CalculationResult {
    const area = Math.max(input.areaM2, 0);
    const thicknessM = Math.max(input.espesorCm, 0) / 100;
    const wasteFactor = 1 + Math.max(input.desperdicioPorcentaje, 0) / 100;
    const volume = area * thicknessM * wasteFactor;

    // Mortero típico para pañete 1:4. Aproximación práctica:
    // 1 m3 de mortero consume cerca de 7.5 bultos de cemento, 1.05 m3 de arena y 220 L de agua.
    const cementoBultos = volume * 7.5;
    const cementoKg = cementoBultos * 50;
    const arenaM3 = volume * 1.05;
    const aguaLitros = volume * 220;

    const costoCemento = cementoBultos * input.precios.cemento;
    const costoArena = arenaM3 * input.precios.arena;
    const costoAgua = aguaLitros * input.precios.agua;
    const costoMateriales = costoCemento + costoArena + costoAgua;
    const costoManoObra = area * input.precios.manoObraM2;
    const costoTotal = costoMateriales + costoManoObra;

    const cuadrillaRendimiento = Math.max(input.rendimientoM2Dia, 1) * Math.max(input.numeroTrabajadores, 1);
    const diasTrabajo = area / cuadrillaRendimiento;

    return {
      areaM2: area,
      volumenMorteroM3: volume,
      cementoKg,
      cementoBultos,
      arenaM3,
      aguaLitros,
      costoCemento,
      costoArena,
      costoAgua,
      costoMateriales,
      costoManoObra,
      costoTotal,
      diasTrabajo,
      horasTrabajo: diasTrabajo * 8
    };
  }

  private mapPriceBook(items: PriceBookItem[] | null | undefined): MaterialPrices {
    if (!items?.length) return this.defaultPrices;
    return {
      cemento: this.findPrice(items, ['cemento', 'cement', 'bulto']) ?? this.defaultPrices.cemento,
      arena: this.findPrice(items, ['arena', 'sand']) ?? this.defaultPrices.arena,
      agua: this.findPrice(items, ['agua', 'water']) ?? this.defaultPrices.agua,
      manoObraM2: this.findPrice(items, ['mano', 'labor', 'obra']) ?? this.defaultPrices.manoObraM2
    };
  }

  private findPrice(items: PriceBookItem[], terms: string[]): number | null {
    const found = items.find(item => {
      const text = `${item.Type ?? ''} ${item.Name ?? ''}`.toLowerCase();
      return terms.some(term => text.includes(term));
    });
    return typeof found?.Price === 'number' ? found.Price : null;
  }
}
