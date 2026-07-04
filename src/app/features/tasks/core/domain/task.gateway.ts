import { Observable } from 'rxjs';
import { ITask } from './interfaces/task.interface';

export abstract class TaskGateway {
  abstract getAll(filters: ITask.FilterGetTasks): Observable<ITask.Item[]>;

  abstract getNextToExpire(search: string): Observable<ITask.Item[]>;

  abstract create(task: ITask.CreateRequest): Observable<ITask.Item>;

  abstract update(
    id: number,
    task: Partial<ITask.UpdateRequest>,
  ): Observable<boolean>;

  abstract changeStatus(id: number, status: ITask.Status): Observable<boolean>;

  abstract delete(id: number): Observable<boolean>;
}
