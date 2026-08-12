import { ScreenName } from '../types';

export interface RouteConfig {
  name: ScreenName;
  title: string;
  purpose: string;
  actions: string;
  next: string;
}
