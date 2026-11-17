import { ApplicationConfig, mergeApplicationConfig } from '@angular/core';
import { provideServerRendering, withRoutes } from '@angular/ssr';
import { provideUniversal } from '@ng-web-apis/universal';
import { appConfig as browserConfig } from './app.config';
import { serverRoutes } from './app.routes.server';

// provideUniversal() stubs the browser globals (matchMedia, storage, ...) Taiga reads at
// startup, so prerendering in Node works.
const serverConfig: ApplicationConfig = {
  providers: [provideServerRendering(withRoutes(serverRoutes)), provideUniversal()],
};

export const appConfig = mergeApplicationConfig(browserConfig, serverConfig);
