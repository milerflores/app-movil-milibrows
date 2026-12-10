export interface DocumentType {
  id: number;
  codigo: string;
  nombre: string;
  activo: boolean;
}

export interface Profile {
  id: number;
  correo: string;
  roles: string[];
  activo: boolean;
  id_cliente: number | null;
  id_empleado: number | null;
  /** Falso mientras el cliente no abra el enlace de verificación; no puede reservar. */
  correo_verificado?: boolean;
  persona: {
    id?: number;
    id_tipo_documento?: number | null;
    tipo_documento?: DocumentType | null;
    numero_documento?: string | null;
    nombre: string;
    apellido_paterno: string;
    apellido_materno: string | null;
    nombre_completo: string;
    telefono: string | null;
    correo_contacto: string | null;
  } | null;
}

export interface ServiceCategory {
  id: number;
  nombre: string;
  orden: number;
}

export interface Service {
  id: number;
  id_categoria?: number | null;
  nombre: string;
  descripcion: string | null;
  imagen_url: string | null;
  precio: string;
  duracion_minutos: number;
  activo?: boolean;
}

export interface PublicStylist {
  id: number;
  nombre_completo: string;
  imagen_url: string | null;
  ids_servicios?: number[];
}

export interface ManualDiscount {
  monto: string;
  id_motivo_descuento: number | null;
  motivo: string | null;
  nota: string | null;
  fecha_creacion: string;
}

export type ServiceExecutionState =
  | 'pendiente'
  | 'en_proceso'
  | 'realizado'
  | 'cancelado'
  | 'no_realizado';

export interface AppointmentService {
  id: number;
  id_servicio: number;
  id_empleado: number;
  estilista?: string | null;
  nombre_servicio: string | null;
  precio_lista: string;
  monto_descuento_automatico: string;
  precio_final: string;
  duracion_minutos: number;
  hora_inicio: string;
  fecha_inicio_real?: string | null;
  fecha_fin_real?: string | null;
  estado_servicio: ServiceExecutionState;
  motivo_estado_servicio: string | null;
  descuento_manual?: ManualDiscount | null;
}

export interface PaymentCancellation {
  id_usuario: number;
  motivo: string;
  fecha_creacion: string;
}

export interface AppointmentPayment {
  id: number;
  id_metodo_pago: number;
  metodo: string | null;
  importe: string;
  fecha_cobro: string;
  referencia_pago: string | null;
  anulado: boolean;
  anulacion?: PaymentCancellation | null;
}

export interface Appointment {
  id: number;
  id_cliente?: number;
  id_nivel?: number | null;
  nivel?: {
    id: number;
    nombre: string;
    porcentaje_descuento: string;
  } | null;
  fecha: string;
  fecha_inicio: string | null;
  fecha_fin: string | null;
  origen?: 'web' | 'recepcion' | 'whatsapp' | 'otro';
  estado: 'confirmada' | 'completada' | 'cancelada' | 'no_asistio';
  servicios: AppointmentService[];
  cobros?: AppointmentPayment[];
  total_realizado?: string;
  total_pagado?: string;
  saldo_pendiente?: string;
}

export interface AvailabilityInterval {
  hora_inicio?: string;
  hora_fin?: string;
  fecha_inicio: string;
  fecha_fin: string;
}

export interface Availability {
  id_empleado: number;
  nombre_completo: string;
  duracion_minutos: number;
  intervalos: AvailabilityInterval[];
}

export interface HistoryEntry extends AppointmentService {
  id_cita: number;
  servicio?: { id: number; nombre: string } | null;
  cita: {
    id?: number;
    fecha: string;
    estado?: string;
  };
}

export interface LoyaltyLevel {
  id: number;
  nombre: string;
  puntos_minimos: number;
  porcentaje_descuento: string;
  activo: boolean;
}

export interface PointMovement {
  id: number;
  id_cliente: number;
  id_cobro: number | null;
  tipo: 'ganado' | 'reversion' | 'ajuste';
  puntos: number;
  motivo: string | null;
  fecha_creacion: string;
}

/** GET /estudio (solo los campos que usa la app). */
export interface StudioInfo {
  /** Máximo de servicios por cita nueva. */
  max_servicios_cita: number;
  /** Horas antes del inicio hasta las que el cliente puede cancelar o reprogramar (0 = sin límite). */
  horas_minimas_cambio_cita: number;
}

export interface Loyalty {
  puntos: number;
  monto_por_punto: string;
  nivel: LoyaltyLevel;
  siguiente_nivel: {
    id: number;
    nombre: string;
    puntos_minimos: number;
    porcentaje_descuento: string;
    puntos_faltantes: number;
  } | null;
  servicios_realizados: number;
  visitas: number;
  monto_pagado: string;
  movimientos: PointMovement[];
}

export interface ClientPayment {
  id: number;
  id_cita: number;
  id_metodo_pago: number;
  importe: string;
  fecha_cobro: string;
  referencia_pago: string | null;
  anulado: boolean;
  anulacion?: PaymentCancellation | null;
  metodo?: { id: number; codigo: string; nombre: string };
  cita?: { id: number; fecha: string; estado: string };
}
