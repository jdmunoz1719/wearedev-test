import { Inject, Injectable } from '@angular/core';
import { ITask } from '../interfaces/task.interface';
import { TASK_GATEWAY } from '../task-gateway.token';
import { TaskGateway } from '../task.gateway';

@Injectable({ providedIn: 'root' })
export class GetTasksUseCase {
  constructor(@Inject(TASK_GATEWAY) private taskGateway: TaskGateway) {}

  execute(filters: ITask.FilterGetTasks) {
    return this.taskGateway.getAll(filters);
  }
}
