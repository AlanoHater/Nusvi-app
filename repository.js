import { saveLocalRecord } from "./storage.js";

export class RegistroRepository {
  constructor(config = {}) {
    this.dbEndpoint = config.dbEndpoint || "";
    this.enableRemoteSync = Boolean(config.enableRemoteSync);
  }

  async save(record) {
    saveLocalRecord(record);

    if (this.enableRemoteSync) {
      await this.saveToDatabase(record);
    }

    return record;
  }

  async saveToDatabase(record) {
    if (!this.dbEndpoint) {
      throw new Error("No hay endpoint de base de datos configurado.");
    }

    const response = await fetch(this.dbEndpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(record)
    });

    if (!response.ok) {
      throw new Error("No se pudo guardar el registro en la base de datos.");
    }
  }
}
