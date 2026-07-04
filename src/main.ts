import { bootstrapApplication } from '@angular/platform-browser';
import {
  PreloadAllModules,
  RouteReuseStrategy,
  provideRouter,
  withPreloading,
} from '@angular/router';
import {
  IonicRouteStrategy,
  provideIonicAngular,
} from '@ionic/angular/standalone';

import { defineCustomElements as jeepSqlite } from 'jeep-sqlite/loader';
import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';
import { registerAppIcons } from './app/core/config/icons.config';
import { taskGatewayProvider } from './app/features/tasks/core/task.provider';

jeepSqlite(window);

registerAppIcons();

bootstrapApplication(AppComponent, {
  providers: [
    taskGatewayProvider,
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideIonicAngular(),
    provideRouter(routes, withPreloading(PreloadAllModules)),
  ],
});
