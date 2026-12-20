import { createClient } from '@aws-amplifygen3/backend-client-js';

const backendUrl = import.meta.env.AMPLIFY_BACKEND_URL;
const publishableKey = import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY;

/** Sin URL o sin publishable key no se crea cliente y el frontend corre con datos mock. */
export const backend =
  backendUrl && publishableKey ? createClient(backendUrl, publishableKey) : null;

export const isMockMode = backend === null;
