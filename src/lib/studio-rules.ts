import type { StudioInfo } from '@/lib/types';
import { useResource } from '@/lib/use-resource';

/** Valores predeterminados de la API mientras se consulta GET /estudio. */
export const DEFAULT_MAX_SERVICES = 2;
export const DEFAULT_MIN_HOURS_TO_CHANGE = 4;

/** Reglas de reserva publicadas por la API en GET /estudio. */
export function useStudioRules() {
  const studio = useResource<StudioInfo>('/estudio');
  const max = studio.data?.max_servicios_cita;
  const hours = studio.data?.horas_minimas_cambio_cita;
  return {
    maxServices: typeof max === 'number' && max > 0 ? max : DEFAULT_MAX_SERVICES,
    minHoursToChange: typeof hours === 'number' && hours >= 0 ? hours : DEFAULT_MIN_HOURS_TO_CHANGE,
  };
}
