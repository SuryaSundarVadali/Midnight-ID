/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_MIDNIGHT_NETWORK?: string;
  readonly VITE_IPFS_GATEWAY?: string;
  readonly VITE_IPFS_API?: string;
  readonly VITE_PINATA_JWT?: string;
  // Add other VITE_ env variables here as needed
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}