// CollectiveAccess API service layer

export interface CAConfig {
  baseUrl: string;
  username: string;
  password: string;
  authToken?: string | undefined;
}

export interface CAObject {
  object_id: string;
  idno: string;
  preferred_labels: { name: string }[];
  type_id?: string;
  access?: string;
  status?: string;
  [key: string]: unknown;
}

export class CollectiveAccessAPI {
  private config: CAConfig;

  constructor(config: CAConfig) {
    this.config = config;
  }

  private get baseUrl() {
    return this.config.baseUrl.replace(/\/$/, "");
  }

  // Authenticate and get token
  async authenticate(): Promise<string> {
    const res = await fetch(
      `${this.baseUrl}/service.php/auth/login?username=${encodeURIComponent(
        this.config.username
      )}&password=${encodeURIComponent(this.config.password)}&format=json`
    );
    if (!res.ok) throw new Error("Authentication failed");
    const data = await res.json();
    if (!data.authToken) throw new Error(data.errors?.[0] || "No auth token returned");
    this.config.authToken = data.authToken;
    return data.authToken;
  }

  private async getToken(): Promise<string> {
    if (this.config.authToken) return this.config.authToken;
    return await this.authenticate();
  }

  private async request(
    endpoint: string,
    method = "GET",
    body?: object
  ): Promise<unknown> {
    const token = await this.getToken();
    const url = `${this.baseUrl}/service.php${endpoint}`;
    const res = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        authToken: token,
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    if (!res.ok) throw new Error(`CA API error: ${res.status} ${res.statusText}`);
    return res.json();
  }

  // Test connection
  async testConnection(): Promise<boolean> {
    try {
      await this.authenticate();
      return true;
    } catch {
      return false;
    }
  }

  // List all objects
  async listObjects(query = "*", limit = 100): Promise<CAObject[]> {
    const data = await this.request(
      `/find/ca_objects?q=${encodeURIComponent(query)}&limit=${limit}&format=json`
    ) as { results?: CAObject[] };
    return data.results || [];
  }

  // Get single object by ID
  async getObject(id: string | number): Promise<CAObject> {
    const data = await this.request(`/item/ca_objects/id/${id}`) as CAObject;
    return data;
  }

  // Create new object
  async createObject(fields: Record<string, unknown>): Promise<{ object_id: string }> {
    const data = await this.request("/item/ca_objects", "PUT", {
      intrinsic_fields: {
        type_id: fields.type_id || "mineral",
        idno: fields.idno || "",
        status: 0,
        access: 1,
      },
      preferred_labels: [
        {
          locale: "de_DE",
          name: fields.title || fields.name || "Untitled",
        },
      ],
      ...fields,
    }) as { object_id: string };
    return data;
  }

  // Edit existing object
  async updateObject(
    id: string | number,
    fields: Record<string, unknown>
  ): Promise<unknown> {
    return this.request(`/item/ca_objects/id/${id}`, "POST", fields);
  }

  // Delete object
  async deleteObject(id: string | number): Promise<unknown> {
    return this.request(`/item/ca_objects/id/${id}`, "DELETE");
  }

  // Search objects
  async searchObjects(query: string): Promise<CAObject[]> {
    return this.listObjects(query);
  }
}

// Get saved config from localStorage
export function getCAConfig(): CAConfig | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("ca_config");
  if (!raw) return null;
  try {
    return JSON.parse(raw) as CAConfig;
  } catch {
    return null;
  }
}

// Save config to localStorage
export function saveCAConfig(config: CAConfig): void {
  localStorage.setItem("ca_config", JSON.stringify(config));
}

// Get a ready-to-use CA instance (or null if not configured)
export function getCAInstance(): CollectiveAccessAPI | null {
  const config = getCAConfig();
  if (!config?.baseUrl || !config?.username) return null;
  return new CollectiveAccessAPI(config);
}

export function isCAConfigured(): boolean {
  const config = getCAConfig();
  return !!(config?.baseUrl && config?.username && config?.password);
}