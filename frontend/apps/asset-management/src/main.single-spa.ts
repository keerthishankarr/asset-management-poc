import { NgZone } from '@angular/core';
import { platformBrowser } from '@angular/platform-browser';
import { Router } from '@angular/router';
import singleSpaAngular, { getSingleSpaExtraProviders } from 'single-spa-angular';

import { AppModule } from './app/app.module';
import { environment } from './environments/environment';

const lifecycles = singleSpaAngular({
  bootstrapFunction: singleSpaProps => {
    singleSpaProps.props = singleSpaProps.props || {};
    
    if (environment.production) {
      // Enable production mode in production
      // enableProdMode(); // Commented out to avoid duplicate calls
    }

    const extraProviders = getSingleSpaExtraProviders();
    
    return platformBrowser(extraProviders)
      .bootstrapModule(AppModule)
      .then(module => {
        // Handle routing for Single-SPA
        const router = module.injector.get(Router);
        const ngZone = module.injector.get(NgZone);
        
        // Navigate to the current route when mounted
        ngZone.run(() => {
          const currentPath = window.location.pathname;
          if (currentPath.startsWith('/assets')) {
            const assetPath = currentPath.replace('/assets', '') || '/';
            router.navigateByUrl(assetPath);
          }
        });
        
        return module;
      })
      .catch(err => {
        console.error('Error bootstrapping Asset Management MFE:', err);
        throw err;
      });
  },
  template: '<app-root />',
  Router,
  NgZone,
});

export const bootstrap = lifecycles.bootstrap;
export const mount = lifecycles.mount;
export const unmount = lifecycles.unmount;