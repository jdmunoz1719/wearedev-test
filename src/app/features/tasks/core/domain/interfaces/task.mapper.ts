import { ITask } from './task.interface';

export class TaskMapper {
  static toItem(row: ITask.RowItem): ITask.Item {
    return {
      id: row.id,
      title: row.title,
      description: row.description,
      status: row.status as ITask.Status,
      dueDate: row.due_date,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      createdBy: row.created_by || '',
      deleted: !!row.deleted,
    };
  }

  static toItemList(rows: ITask.RowItem[]): ITask.Item[] {
    return rows.map((row) => this.toItem(row));
  }
}
