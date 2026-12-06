/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  /** Comma-separated emails allowed to open /mc-portal (UI guard only). */
  readonly VITE_ADMIN_EMAILS?: string;
}
