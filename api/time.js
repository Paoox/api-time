// api/time.js
// Endpoint: GET https://tu-proyecto.vercel.app/api/time
//
// Regresa la fecha y hora actual en America/Mexico_City, calculada
// a partir del reloj del propio servidor (sincronizado por NTP por Vercel).
// No depende de ninguna API externa de terceros.

export default function handler(req, res) {
  try {
    const now = new Date(); // hora del servidor, siempre UTC internamente

    const timeZone = 'America/Mexico_City';

    // Formateador nativo de JS con soporte de zonas horarias IANA.
    // No requiere librerías externas ni mantenimiento de tablas de DST.
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
      weekday: 'long',
    });

    const parts = formatter.formatToParts(now).reduce((acc, p) => {
      acc[p.type] = p.value;
      return acc;
    }, {});

    // Construir el datetime local en formato ISO-like (sin offset, ya es CDMX)
    const local_datetime = `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}`;

    // Offset actual de CDMX respecto a UTC (cambia solo si México reactivara
    // horario de verano algún día; por ahora es fijo -06:00).
    const offsetFormatter = new Intl.DateTimeFormat('en-US', {
      timeZone,
      timeZoneName: 'shortOffset',
    });
    const offsetPart = offsetFormatter
      .formatToParts(now)
      .find((p) => p.type === 'timeZoneName');
    let timezone_offset = '-06:00';
    if (offsetPart) {
      const raw = offsetPart.value.replace('GMT', ''); // ej: "-6"
      const sign = raw.startsWith('-') ? '-' : '+';
      const hours = raw.replace(/[+-]/, '').padStart(2, '0');
      timezone_offset = `${sign}${hours}:00`;
    }

    // Día de la semana en español, mapeado desde el nombre en inglés
    const diasSemana = {
      Monday: 'lunes',
      Tuesday: 'martes',
      Wednesday: 'miércoles',
      Thursday: 'jueves',
      Friday: 'viernes',
      Saturday: 'sábado',
      Sunday: 'domingo',
    };

    res.status(200).json({
      local_datetime,                     // ej: "2026-06-30T17:35:00"
      timezone: timeZone,
      timezone_offset,                     // ej: "-06:00"
      day_of_week: diasSemana[parts.weekday] || parts.weekday,
      utc_datetime: now.toISOString(),     // referencia, por si se necesita
    });
  } catch (error) {
    res.status(500).json({
      error: 'No se pudo calcular la hora actual',
      detail: error.message,
    });
  }
}