const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;
const NOMBRE_REGEX = /^[\p{L} .'\-]{3,80}$/u;
const FOLIO_REGEX = /^[A-Za-z0-9-]{4,30}$/;
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

function isValidDateString(value) {
  if (!value) {
    return false;
  }

  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    return false;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date <= today;
}

function buildErrorMap(values) {
  const errors = {};

  if (!values.nombreTecnico || !NOMBRE_REGEX.test(values.nombreTecnico.trim())) {
    errors.nombreTecnico = "Escribe un nombre valido (minimo 3 caracteres).";
  }

  if (!values.folio || !FOLIO_REGEX.test(values.folio.trim())) {
    errors.folio = "El folio solo acepta letras, numeros y guion (4 a 30).";
  }

  if (!isValidDateString(values.fecha)) {
    errors.fecha = "Selecciona una fecha valida que no sea futura.";
  }

  if (!values.horaAsignacion || !TIME_REGEX.test(values.horaAsignacion)) {
    errors.horaAsignacion = "Ingresa una hora de asignacion valida.";
  }

  if (!values.horaSalida || !TIME_REGEX.test(values.horaSalida)) {
    errors.horaSalida = "Ingresa una hora de salida valida.";
  }

  if (!values.horaLlegada || !TIME_REGEX.test(values.horaLlegada)) {
    errors.horaLlegada = "Ingresa una hora de llegada valida.";
  }

  if (!values.fotoLlegada) {
    errors.fotoLlegada = "Debes cargar una foto de llegada a sitio.";
  } else if (!values.fotoLlegada.type.startsWith("image/")) {
    errors.fotoLlegada = "El archivo debe ser una imagen valida.";
  } else if (values.fotoLlegada.size > MAX_IMAGE_SIZE_BYTES) {
    errors.fotoLlegada = "La imagen excede el maximo de 5 MB.";
  }

  return errors;
}

export function validateRegistro(values) {
  const errors = buildErrorMap(values);
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}
