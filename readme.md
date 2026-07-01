# API de hora CDMX para bot UVM

Endpoint serverless mínimo. No depende de ninguna API externa de terceros:
usa el reloj del propio servidor de Vercel (sincronizado por NTP automáticamente
por su infraestructura) y lo convierte a `America/Mexico_City` con las
funciones nativas de Node.js (`Intl.DateTimeFormat`).

## Estructura

```
vercel-time-api/
├── api/
│   └── time.js     <- el endpoint
└── package.json
```

Vercel detecta automáticamente cualquier archivo dentro de `/api` y lo expone
como una función serverless. No hay que configurar nada más.

## Pasos para desplegar

1. Sube esta carpeta a un repositorio de GitHub (puede ser privado).
2. Entra a vercel.com con tu cuenta (la misma que usas para frontend funciona igual).
3. "Add New Project" → selecciona el repositorio.
4. Vercel detecta que no hay framework (o detecta "Other") — no necesitas
   tocar ningún ajuste de build, déjalo todo por default.
5. Click en "Deploy".
6. En unos segundos te da una URL pública, por ejemplo:
   `https://uvm-time-api.vercel.app`

## Cómo probarlo

Una vez desplegado, abre en el navegador o con curl:

```
GET https://uvm-time-api.vercel.app/api/time
```

Respuesta esperada (ejemplo):

```json
{
  "local_datetime": "2026-06-30T17:35:00",
  "timezone": "America/Mexico_City",
  "timezone_offset": "-06:00",
  "day_of_week": "martes",
  "utc_datetime": "2026-06-30T23:35:00.000Z"
}
```

## Conectarlo en genaitechstudio

En "Integraciones", crear una nueva integración tipo GET:

- Método: `GET`
- URL: `https://uvm-time-api.vercel.app/api/time`
- Sin body, sin headers especiales.

Y en el prompt, usar `local_datetime` y `day_of_week` directamente, sin
ningún cálculo adicional (igual que se documentó para timeapi.bio).

## Notas de mantenimiento

- No requiere actualizar ninguna tabla de zonas horarias: `Intl.DateTimeFormat`
  usa la base de datos IANA que Node.js mantiene actualizada en cada versión
  del runtime de Vercel.
- Si México alguna vez reactivara el horario de verano, este código lo
  reflejaría automáticamente (el offset se calcula dinámicamente, no está
  hardcodeado), a diferencia de una regla de prompt con resta fija de 6 horas.
- Costo: $0. Esta función se ejecuta en milisegundos y cae muy por debajo de
  cualquier límite del plan gratuito de Vercel para este volumen de tráfico.