import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IonContent, IonSearchbar } from '@ionic/angular/standalone';
import { Subscription } from 'rxjs';
import { ITask } from 'src/app/features/tasks/core/domain/interfaces/task.interface';
import { GetTasksNextToExpireUseCase } from 'src/app/features/tasks/core/domain/use-cases/get-tasks-next-to-expire.use-case';
import { ListTasksComponent } from '../../components/list-tasks/list-tasks.component';

@Component({
  selector: 'app-tasks-next-to-expire-segment',
  templateUrl: './tasks-next-to-expire-segment.component.html',
  styleUrls: ['./tasks-next-to-expire-segment.component.scss'],
  imports: [IonContent, ListTasksComponent, IonSearchbar],
})
export class TasksNextToExpireSegmentComponent implements OnInit {
  private getTasksNextToExpireUseCase = inject(GetTasksNextToExpireUseCase);
  private destroyRef = inject(DestroyRef);

  public tasks = signal<ITask.Item[]>([]);

  private getNextToExpire$!: Subscription;

  ngOnInit() {
    this.getNextToExpire('');
  }

  searchTasks(event: Event) {
    const target = event.target as HTMLIonSearchbarElement;
    const search = target.value?.toLowerCase() || '';

    this.getNextToExpire(search);
  }

  getNextToExpire(search: string) {
    this.getNextToExpire$?.unsubscribe();

    this.getNextToExpire$ = this.getTasksNextToExpireUseCase
      .execute(search)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (tasks) => {
          this.tasks.set(tasks);
          console.log(tasks);
        },
      });
  }
}
