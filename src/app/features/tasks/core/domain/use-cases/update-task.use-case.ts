import { Inject, Injectable } from '@angular/core';
import { ITask } from '../interfaces/task.interface';
import { TASK_GATEWAY } from '../task-gateway.token';
import { TaskGateway } from '../task.gateway';

@Injectable({ providedIn: 'root' })
export class UpdateTaskUseCase {
  constructor(@Inject(TASK_GATEWAY) private taskGateway: TaskGateway) {}

  execute(id: number, task: ITask.UpdateRequest) {
    return this.taskGateway.update(id, task);
  }
}
