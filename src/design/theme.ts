import { tokens } from './tokens';

export const color = (name: keyof typeof tokens.colors): string => {
  return tokens.colors[name];
};

export const radius = (name: keyof typeof tokens.radius): string => {
  return tokens.radius[name];
};

export const spacing = (name: keyof typeof tokens.spacing): string => {
  return tokens.spacing[name];
};

export { tokens };
