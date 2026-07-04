import { inject, Injectable } from '@angular/core';
import { defer, Observable } from 'rxjs';
import { DatabaseService } from 'src/app/core/database/database.service';
import { addHoursDate, toLocalISOString } from 'src/app/shared/utils/date';
import { ITask } from '../domain/interfaces/task.interface';
import { TaskMapper } from '../domain/interfaces/task.mapper';
import { TaskGateway } from '../domain/task.gateway';

@Injectable({ providedIn: 'root' })
export class ImplTaskGateway implements TaskGateway {
  private readonly database = inject(DatabaseService);

  getAll(filters: ITask.FilterGetTasks): Observable<ITask.Item[]> {
    return defer(async () => {
      const db = await this.database.getConnection();
      let query = 'SELECT * FROM tasks WHERE deleted = 0';
      const params: any[] = [];

      if (filters.status !== 'All') {
        query += ' AND status = ?';
        params.push(filters.status);
      }

      if (filters.search) {
        query +=
          ' AND (title LIKE ? OR description LIKE ? OR created_by LIKE ?)';
        params.push(
          `%${filters.search}%`,
          `%${filters.search}%`,
          `%${filters.search}%`,
        );
      }

      query += ' ORDER BY created_at DESC';

      const res = await db.query(query, params);

      const tasks = res.values ?? [];

      return TaskMapper.toItemList(tasks);
    });
  }

  getNextToExpire(search: string): Observable<ITask.Item[]> {
    return defer(async () => {
      const db = await this.database.getConnection();
      const now = new Date();
      const limit = addHoursDate(now, ITask.HOURS_NEXT_TO_EXPIRE);

      let query = `SELECT * FROM tasks WHERE deleted = 0 AND status != ? AND due_date BETWEEN ? AND ?`;
      const params: any[] = [
        ITask.Status.COMPLETED,
        toLocalISOString(now),
        toLocalISOString(limit),
      ];

      if (search) {
        query +=
          ' AND (title LIKE ? OR description LIKE ? OR created_by LIKE ?)';
        params.push(`%${search}%`, `%${search}%`, `%${search}%`);
      }

      query += ' ORDER BY created_at DESC';

      console.log(query, params);

      const res = await db.query(query, params);

      const tasks = res.values ?? [];

      return TaskMapper.toItemList(tasks);
    });
  }

  create(task: ITask.CreateRequest): Observable<ITask.Item> {
    return defer(async () => {
      const db = await this.database.getConnection();
      const now = new Date().toISOString();

      const result = await db.run(
        `INSERT INTO tasks
        (title, description, status, due_date, created_at, updated_at, created_by, deleted)
       VALUES (?, ?, ?, ?, ?, ?, ?, 0)`,
        [
          task.title,
          task.description ?? null,
          ITask.Status.PENDING,
          task.dueDate,
          now,
          null,
          task.createdBy,
        ],
      );

      const insertedId = result.changes?.lastId;
      const res = await db.query('SELECT * FROM tasks WHERE id = ?', [
        insertedId,
      ]);

      return TaskMapper.toItem(res.values![0]);
    });
  }

  update(id: number, task: Partial<ITask.UpdateRequest>): Observable<boolean> {
    return defer(async () => {
      const db = await this.database.getConnection();
      const now = new Date().toISOString();

      const result = await db.run(
        `UPDATE tasks SET title = ?, description = ?, due_date = ?, updated_at = ? WHERE id = ? AND deleted = 0`,
        [task.title, task.description ?? null, task.dueDate, now, id],
      );

      return (result.changes?.changes ?? 0) > 0;
    });
  }

  changeStatus(id: number, status: ITask.Status): Observable<boolean> {
    return defer(async () => {
      const db = await this.database.getConnection();
      const now = new Date().toISOString();

      const result = await db.run(
        'UPDATE tasks SET status = ?, updated_at = ? WHERE id = ? AND deleted = 0',
        [status, now, id],
      );

      return (result.changes?.changes ?? 0) > 0;
    });
  }

  delete(id: number): Observable<boolean> {
    return defer(async () => {
      const db = await this.database.getConnection();
      const now = new Date().toISOString();

      const result = await db.run(
        'UPDATE tasks SET deleted = 1, updated_at = ? WHERE id = ? AND deleted = 0',
        [now, id],
      );

      return (result.changes?.changes ?? 0) > 0;
    });
  }
}
