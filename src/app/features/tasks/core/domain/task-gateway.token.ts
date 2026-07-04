import { InjectionToken, inject } from '@angular/core';
import { ImplTaskGateway } from '../infrastructure/task-gateway-impl.service';
import { TaskGateway } from './task.gateway';

export const TASK_GATEWAY = new InjectionToken<TaskGateway>('TaskGateway', {
  providedIn: 'root',
  factory: () => inject(ImplTaskGateway),
});
