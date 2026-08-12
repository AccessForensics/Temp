/**
 * Production Configuration Seam
 */

export interface AppConfig {
  env: 'prototype' | 'development' | 'production' | 'test';
  isPrototypeMode: boolean;
  apiBaseUrl: string;
}

function getEnv(key: 'VITE_NOTEBOX_APP_ENV' | 'VITE_NOTEBOX_PROTOTYPE_MODE' | 'VITE_NOTEBOX_API_BASE_URL'): string | undefined {
  let val: string | undefined = undefined;
  if (key === 'VITE_NOTEBOX_APP_ENV') {
    try {
      val = import.meta.env.VITE_NOTEBOX_APP_ENV;
    } catch (e) {}
    if (val === undefined && typeof process !== 'undefined' && process.env) {
      val = process.env.VITE_NOTEBOX_APP_ENV;
    }
  }
  if (key === 'VITE_NOTEBOX_PROTOTYPE_MODE') {
    try {
      val = import.meta.env.VITE_NOTEBOX_PROTOTYPE_MODE;
    } catch (e) {}
    if (val === undefined && typeof process !== 'undefined' && process.env) {
      val = process.env.VITE_NOTEBOX_PROTOTYPE_MODE;
    }
  }
  if (key === 'VITE_NOTEBOX_API_BASE_URL') {
    try {
      val = import.meta.env.VITE_NOTEBOX_API_BASE_URL;
    } catch (e) {}
    if (val === undefined && typeof process !== 'undefined' && process.env) {
      val = process.env.VITE_NOTEBOX_API_BASE_URL;
    }
  }
  return val;
}

function parseConfig(): AppConfig {
  const env = getEnv('VITE_NOTEBOX_APP_ENV');
  if (!env) {
    throw new Error('VITE_NOTEBOX_APP_ENV is missing.');
  }
  if (env !== 'prototype' && env !== 'development' && env !== 'production' && env !== 'test') {
    throw new Error(`VITE_NOTEBOX_APP_ENV is invalid: "${env}"`);
  }

  if (env === 'prototype') {
    return {
      env: 'prototype',
      isPrototypeMode: true,
      apiBaseUrl: getEnv('VITE_NOTEBOX_API_BASE_URL') || ''
    };
  }

  const protoModeStr = getEnv('VITE_NOTEBOX_PROTOTYPE_MODE');
  if (protoModeStr === undefined || protoModeStr === '') {
    throw new Error('VITE_NOTEBOX_PROTOTYPE_MODE is missing.');
  }
  if (protoModeStr !== 'true' && protoModeStr !== 'false') {
    throw new Error(`VITE_NOTEBOX_PROTOTYPE_MODE is invalid. Expected "true" or "false", got: "${protoModeStr}"`);
  }
  const isPrototypeModeVal = protoModeStr === 'true';

  const apiBaseUrl = getEnv('VITE_NOTEBOX_API_BASE_URL') || '';

  if (env === 'production') {
    if (isPrototypeModeVal) {
      throw new Error('VITE_NOTEBOX_PROTOTYPE_MODE cannot be true in a production build.');
    }
    if (!apiBaseUrl) {
      throw new Error('VITE_NOTEBOX_API_BASE_URL is required in production mode.');
    }
  }

  return {
    env,
    isPrototypeMode: isPrototypeModeVal,
    apiBaseUrl
  };
}

const configObj: AppConfig = parseConfig();

export const config: AppConfig = Object.freeze(configObj);

export function isPrototypeMode(): boolean {
  return config.isPrototypeMode;
}

export function getApiBaseUrl(): string {
  return config.apiBaseUrl;
}

