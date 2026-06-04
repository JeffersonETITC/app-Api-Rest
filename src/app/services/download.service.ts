import { Injectable } from '@angular/core';
import JSZip from 'jszip';
import { CalculationInput, CalculationResult } from './material-calculator.service';

@Injectable({ providedIn: 'root' })
export class DownloadService {
  async downloadCalculationZip(input: CalculationInput, result: CalculationResult): Promise<void> {
    const zip = new JSZip();
    const payload = {
      fecha: new Date().toISOString(),
      entrada: input,
      resultado: result
    };

    zip.file('calculo-panete.json', JSON.stringify(payload, null, 2));
    zip.file('resumen-calculo.csv', this.buildCsvSummary(result));

    const blob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `calculo-panete-${Date.now()}.zip`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  private buildCsvSummary(result: CalculationResult): string {
    const separator = ';';
    const rows: Array<[string, string, string]> = [
      ['Concepto', 'Valor', 'Unidad'],
      ['Area', result.areaM2.toFixed(2), 'm2'],
      ['Volumen de mortero', result.volumenMorteroM3.toFixed(3), 'm3'],
      ['Cemento (bultos)', result.cementoBultos.toFixed(2), 'bultos'],
      ['Cemento (peso)', result.cementoKg.toFixed(1), 'kg'],
      ['Arena', result.arenaM3.toFixed(3), 'm3'],
      ['Agua', result.aguaLitros.toFixed(1), 'L'],
      ['Costo materiales', result.costoMateriales.toFixed(0), 'COP'],
      ['Costo mano de obra', result.costoManoObra.toFixed(0), 'COP'],
      ['Costo total', result.costoTotal.toFixed(0), 'COP'],
      ['Tiempo estimado (dias)', result.diasTrabajo.toFixed(2), 'dias'],
      ['Tiempo estimado (horas)', result.horasTrabajo.toFixed(1), 'horas']
    ];

    const csv = rows
      .map(columns => columns.map(value => this.escapeCsv(value, separator)).join(separator))
      .join('\r\n');

    // BOM para que Excel detecte UTF-8 correctamente
    return '﻿' + csv;
  }

  private escapeCsv(value: string, separator: string): string {
    if (value.includes(separator) || value.includes('"') || value.includes('\n')) {
      return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
  }
}
