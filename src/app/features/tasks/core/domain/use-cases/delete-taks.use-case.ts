import { Inject, Injectable } from '@angular/core';
import { TASK_GATEWAY } from '../task-gateway.token';
import { TaskGateway } from '../task.gateway';

@Injectable({ providedIn: 'root' })
export class DeleteTaskUseCase {
  constructor(@Inject(TASK_GATEWAY) private taskGateway: TaskGateway) {}

  execute(id: number) {
    return this.taskGateway.delete(id);
  }
}
