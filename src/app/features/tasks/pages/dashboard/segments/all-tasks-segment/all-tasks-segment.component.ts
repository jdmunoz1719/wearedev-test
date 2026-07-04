import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  IonContent,
  IonFab,
  IonFabButton,
  IonIcon,
  IonItem,
  IonRefresher,
  IonRefresherContent,
  IonSearchbar,
  IonSelect,
  IonSelectOption,
  ModalController,
  RefresherCustomEvent,
} from '@ionic/angular/standalone';
import { finalize, Subscription } from 'rxjs';
import { ITask } from 'src/app/features/tasks/core/domain/interfaces/task.interface';
import { GetTasksUseCase } from 'src/app/features/tasks/core/domain/use-cases/get-tasks.use-case';
import { safeEffect } from 'src/app/shared/utils/signals';
import { CreateOrUpdateTaskModalComponent } from '../../components/list-tasks/components/create-or-update-task-modal/create-or-update-task-modal.component';
import { ListTasksComponent } from '../../components/list-tasks/list-tasks.component';

@Component({
  selector: 'app-all-tasks-segment',
  templateUrl: './all-tasks-segment.component.html',
  styleUrls: ['./all-tasks-segment.component.scss'],
  imports: [
    IonRefresherContent,
    ListTasksComponent,
    IonSelectOption,
    IonRefresher,
    IonFabButton,
    IonSearchbar,
    IonContent,
    IonSelect,
    IonIcon,
    IonItem,
    IonFab,
  ],
})
export class AllTasksSegmentComponent {
  private getTasksUseCase = inject(GetTasksUseCase);
  private modalController = inject(ModalController);
  private destroyRef = inject(DestroyRef);

  public tasks = signal<ITask.Item[]>([]);

  public statusesFilter = [
    {
      id: 'All',
      label: 'Todas',
    },
    {
      id: ITask.Status.PENDING,
      label: 'Pendiente',
    },
    {
      id: ITask.Status.POSTPONED,
      label: 'Pospuesta',
    },
    {
      id: ITask.Status.COMPLETED,
      label: 'Completada',
    },
  ];

  private filters = signal<ITask.FilterGetTasks>({
    search: '',
    status: 'All',
  });

  public loading = signal(false);

  private getTasks$!: Subscription;

  constructor() {
    safeEffect(() => this.getTasks(), [this.filters]);
  }

  getTasks(event?: RefresherCustomEvent) {
    this.getTasks$?.unsubscribe();

    this.loading.set(true);

    this.getTasks$ = this.getTasksUseCase
      .execute(this.filters())
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loading.set(false)),
      )
      .subscribe({
        next: (tasks) => {
          this.tasks.set(tasks);

          console.log(tasks);

          event && event.target.complete();
        },
      });
  }

  searchTasks(event: Event) {
    const target = event.target as HTMLIonSearchbarElement;
    const search = target.value?.toLowerCase() || '';

    this.filters.update((filters) => ({ ...filters, search }));
  }

  compareStatusSelected(
    o1: ITask.FilterGetTasks | null,
    o2: ITask.FilterGetTasks | null,
  ): boolean {
    return o1 && o2 ? o1.status === o2.status : o1 === o2;
  }

  changeStatus(event: CustomEvent) {
    this.filters.update((filters) => ({
      ...filters,
      status: event.detail.value,
    }));
  }

  async openModalCreateTask(task?: ITask.Item) {
    const modal = await this.modalController.create({
      component: CreateOrUpdateTaskModalComponent,
      componentProps: {
        task,
      },
    });

    modal.present();

    const { data } = await modal.onWillDismiss();

    data && this.tasks.update((tasks) => [data, ...tasks]);
  }
}
