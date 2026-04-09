import { validateRegistro } from "./validation.js";
import { RegistroRepository } from "./repository.js";

const form = document.getElementById("registroForm");
const fotoInput = document.getElementById("fotoLlegada");
const preview = document.getElementById("preview");
const formStatus = document.getElementById("formStatus");

const fieldNames = [
  "nombreTecnico",
  "folio",
  "fecha",
  "horaAsignacion",
  "horaSalida",
  "horaLlegada",
  "fotoLlegada"
];

const repository = new RegistroRepository({
  enableRemoteSync: false,
  dbEndpoint: ""
});

function getInputByName(name) {
  return form.elements.namedItem(name);
}

function getErrorNode(name) {
  return document.getElementById(`error-${name}`);
}

function setFieldError(name, message) {
  const input = getInputByName(name);
  const errorNode = getErrorNode(name);

  if (!input || !errorNode) {
    return;
  }

  input.setAttribute("aria-invalid", message ? "true" : "false");
  errorNode.textContent = message || "";
}

function clearAllErrors() {
  fieldNames.forEach((name) => setFieldError(name, ""));
}

function collectFormValues() {
  const file = fotoInput.files[0] || null;

  return {
    nombreTecnico: String(getInputByName("nombreTecnico").value || "").trim(),
    folio: String(getInputByName("folio").value || "").trim(),
    fecha: String(getInputByName("fecha").value || "").trim(),
    horaAsignacion: String(getInputByName("horaAsignacion").value || "").trim(),
    horaSalida: String(getInputByName("horaSalida").value || "").trim(),
    horaLlegada: String(getInputByName("horaLlegada").value || "").trim(),
    fotoLlegada: file
  };
}

function attachImagePreview() {
  fotoInput.addEventListener("change", (event) => {
    const [file] = event.target.files;
    if (!file) {
      preview.style.display = "none";
      preview.removeAttribute("src");
      return;
    }

    preview.src = URL.createObjectURL(file);
    preview.style.display = "block";
  });
}

function showStatus(message, type = "") {
  formStatus.classList.remove("success", "error");
  if (type) {
    formStatus.classList.add(type);
  }
  formStatus.textContent = message;
}

async function handleSubmit(event) {
  event.preventDefault();
  clearAllErrors();
  showStatus("");

  const values = collectFormValues();
  const validation = validateRegistro(values);

  if (!validation.isValid) {
    Object.entries(validation.errors).forEach(([name, message]) => {
      setFieldError(name, message);
    });

    const firstInvalid = Object.keys(validation.errors)[0];
    const firstInput = getInputByName(firstInvalid);
    if (firstInput) {
      firstInput.focus();
    }

    showStatus("Corrige los errores antes de guardar.", "error");
    return;
  }

  const record = {
    id: crypto.randomUUID(),
    nombreTecnico: values.nombreTecnico,
    folio: values.folio,
    fecha: values.fecha,
    horaAsignacion: values.horaAsignacion,
    horaSalida: values.horaSalida,
    horaLlegada: values.horaLlegada,
    fotoLlegada: {
      fileName: values.fotoLlegada.name,
      type: values.fotoLlegada.type,
      size: values.fotoLlegada.size
    },
    createdAt: new Date().toISOString(),
    syncStatus: "local-only"
  };

  try {
    await repository.save(record);
    showStatus("Registro guardado en almacenamiento local.", "success");
    form.reset();
    preview.style.display = "none";
    preview.removeAttribute("src");
  } catch (error) {
    showStatus(error.message || "No se pudo guardar el registro.", "error");
  }
}

function attachLiveValidation() {
  fieldNames.forEach((name) => {
    const input = getInputByName(name);
    if (!input) {
      return;
    }

    input.addEventListener("blur", () => {
      const values = collectFormValues();
      const validation = validateRegistro(values);
      setFieldError(name, validation.errors[name] || "");
    });
  });
}

function init() {
  attachImagePreview();
  attachLiveValidation();
  form.addEventListener("submit", handleSubmit);
}

init();
