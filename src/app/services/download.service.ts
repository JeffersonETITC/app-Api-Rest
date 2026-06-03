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
    zip.file('resumen-calculo.txt', this.buildTextSummary(result));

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

  private buildTextSummary(result: CalculationResult): string {
    return [
      'Resumen de calculo de panete',
      `Area: ${result.areaM2.toFixed(2)} m2`,
      `Volumen de mortero: ${result.volumenMorteroM3.toFixed(3)} m3`,
      `Cemento: ${result.cementoBultos.toFixed(2)} bultos / ${result.cementoKg.toFixed(1)} kg`,
      `Arena: ${result.arenaM3.toFixed(3)} m3`,
      `Agua: ${result.aguaLitros.toFixed(1)} L`,
      `Costo materiales: ${result.costoMateriales.toFixed(0)}`,
      `Costo mano de obra: ${result.costoManoObra.toFixed(0)}`,
      `Costo total: ${result.costoTotal.toFixed(0)}`,
      `Tiempo estimado: ${result.diasTrabajo.toFixed(2)} dias / ${result.horasTrabajo.toFixed(1)} horas`
    ].join('\n');
  }
}
