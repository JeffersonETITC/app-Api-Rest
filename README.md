# Calculadora Ionic de pañete para muro

Aplicacion Ionic + Angular para calcular materiales, costos, mano de obra y tiempo estimado para pañetar un muro.

## Funciones incluidas

- Ingreso del area del muro en m2.
- Calculo de volumen de mortero segun espesor y desperdicio.
- Calculo de cemento, arena y agua necesarios.
- Calculo de costo de materiales.
- Calculo de mano de obra.
- Calculo de tiempo estimado de finalizacion.
- Grafica visual dentro de un `ion-card` usando `ion-progress-bar`.
- Resumen en `ion-modal`.
- Botones de:
  - Confirmar calculo.
  - Cancelar calculo.
  - Guardar calculo en un archivo `.zip` descargable.
- Servicio HTTP para consumir la API subida: `/api/aps/pricebook/items`.

## API usada

La API original incluida en `aps-acc-takeoff-cost-main.zip` expone precios en:

```txt
GET http://localhost:3000/api/aps/pricebook/items
```

La app intenta leer elementos tipo:

```json
[
  { "Type": "Cemento", "Price": 35000, "Unit": "bulto" },
  { "Type": "Arena", "Price": 85000, "Unit": "m3" },
  { "Type": "Agua", "Price": 15, "Unit": "litro" },
  { "Type": "Mano de obra", "Price": 18000, "Unit": "m2" }
]
```

Si la API no tiene esos nombres, la aplicacion usa valores por defecto que se pueden editar en pantalla.

## Instalacion

1. Descomprime el ZIP.
2. Abre la carpeta en Visual Studio Code.
3. Instala dependencias:

```bash
npm install
```

4. Ejecuta la app:

```bash
npm start
```

O con proxy hacia la API Node/Express en `localhost:3000`:

```bash
npm run start:proxy
```

## Configurar URL de la API

Edita este archivo:

```txt
src/environments/environment.ts
```

Por defecto viene asi:

```ts
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:3000/api/aps'
};
```

## Formula usada

La app usa una aproximacion practica para mortero de pañete 1:4:

- Volumen de mortero = area x espesor x factor de desperdicio.
- 1 m3 de mortero consume aproximadamente:
  - 7.5 bultos de cemento de 50 kg.
  - 1.05 m3 de arena.
  - 220 litros de agua.

Estos valores se pueden ajustar en el servicio:

```txt
src/app/services/material-calculator.service.ts
```

## Generar build

```bash
npm run build
```

La salida se genera en la carpeta:

```txt
www/
```
