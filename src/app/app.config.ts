// import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
// import { provideRouter } from '@angular/router';
// import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
// import { provideAnimations } from '@angular/platform-browser/animations';
// import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
// import { provideToastr } from 'ngx-toastr';

// import { routes } from './app.routes';
// import { authInterceptor } from './interceptors/auth-interceptor-interceptor';


// export const appConfig: ApplicationConfig = {
//   providers: [
//     provideBrowserGlobalErrorListeners(),
//     provideZoneChangeDetection({ eventCoalescing: true }),
//     provideRouter(routes),
//     provideClientHydration(withEventReplay()),this one is mistake
//     provideHttpClient(withFetch(), withInterceptors([authInterceptor])),
//     provideAnimations(),
//     provideToastr({
//       positionClass: 'toast-top-right',
//       timeOut: 3500,
//       progressBar: true,
//       closeButton: true,
//       preventDuplicates: true
//     })
//   ]
// };
import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideToastr } from 'ngx-toastr';

import { routes } from './app.routes';
import { authInterceptor } from './interceptors/auth-interceptor-interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(withFetch(), withInterceptors([authInterceptor])),
    provideAnimations(),
    provideToastr({
      positionClass: 'toast-top-right',
      timeOut: 3500,
      progressBar: true,
      closeButton: true,
      preventDuplicates: true
    })
  ]
};