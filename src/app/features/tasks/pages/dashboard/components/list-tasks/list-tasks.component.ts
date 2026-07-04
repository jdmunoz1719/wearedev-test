import {
  Component,
  DestroyRef,
  inject,
  input,
  model,
  output,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ActionSheetController,
  IonChip,
  IonIcon,
  IonItem,
  IonItemOption,
  IonItemOptions,
  IonItemSliding,
  IonList,
  IonSkeletonText,
  IonText,
  LoadingController,
  ModalController,
  ToastController,
} from '@ionic/angular/standalone';
import { finalize } from 'rxjs';
import { ITask } from 'src/app/features/tasks/core/domain/interfaces/task.interface';
import { ChangeStatusTaskUseCase } from 'src/app/features/tasks/core/domain/use-cases/change-status-task.use-case';
import { EmptyStateComponent } from 'src/app/shared/components/empty-state/empty-state.component';
import { getTimeToExpire } from 'src/app/shared/utils/date';
import { createArrayByNumber } from 'src/app/shared/utils/helpers';
import { DeleteTaskUseCase } from './../../../../core/domain/use-cases/delete-taks.use-case';
import { CreateOrUpdateTaskModalComponent } from './components/create-or-update-task-modal/create-or-update-task-modal.component';

@Component({
  selector: 'app-list-tasks',
  templateUrl: './list-tasks.component.html',
  styleUrls: ['./list-tasks.component.scss'],
  imports: [
    EmptyStateComponent,
    IonSkeletonText,
    IonItemSliding,
    IonItemOptions,
    IonItemOption,
    IonChip,
    IonText,
    IonItem,
    IonList,
    IonIcon,
  ],
})
export class ListTasksComponent {
  private changeStatusTaskUseCase = inject(ChangeStatusTaskUseCase);
  private actionSheetController = inject(ActionSheetController);
  private loadingController = inject(LoadingController);
  private deleteTaskUseCase = inject(DeleteTaskUseCase);
  private toastController = inject(ToastController);
  private modalController = inject(ModalController);
  private destroyRef = inject(DestroyRef);

  public createArrayByNumber = createArrayByNumber;
  public getTimeToExpire = getTimeToExpire;

  public readonly TASK_STATUSES = ITask.Status;

  public eventRefresh = output();

  public tasks = model<ITask.Item[]>([]);
  public loading = input(false);

  public readonly STATUSES: Record<
    ITask.Status,
    { name: string; color: string }
  > = {
    [ITask.Status.PENDING]: {
      name: 'Pendiente',
      color: 'warning',
    },
    [ITask.Status.COMPLETED]: {
      name: 'Completada',
      color: 'success',
    },
    [ITask.Status.POSTPONED]: {
      name: 'Pospuesta',
      color: 'medium',
    },
  };

  async openModalUpdateTask(task: ITask.Item) {
    const modal = await this.modalController.create({
      component: CreateOrUpdateTaskModalComponent,
      componentProps: {
        task,
      },
    });

    modal.present();

    const { data } = await modal.onWillDismiss();

    data &&
      this.tasks.update((tasks) =>
        tasks.map((t) => (t.id === task?.id ? { ...t, ...data } : t)),
      );
  }

  async openDeleteActionSheet(id: number) {
    const actionSheet = await this.actionSheetController.create({
      header: '¿Estas seguro que quieres eliminar la tarea?',
      buttons: [
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.delete(id, actionSheet);
            return false;
          },
        },
        {
          text: 'Cancelar',
          role: 'cancel',
        },
      ],
    });

    actionSheet.present();
  }

  async openChangeStatusActionSheet(task: ITask.Item) {
    const actionSheet = await this.actionSheetController.create({
      header: 'Cambiar estado',
      buttons: [
        ...Object.entries(this.STATUSES)
          .filter((values) => values[0] !== task.status)
          .map((values) => ({
            text: values[1].name,
            handler: () => {
              this.changeStatus(
                task.id,
                values[0] as ITask.Status,
                actionSheet,
              );
              return false;
            },
          })),

        {
          text: 'Cancelar',
          role: 'cancel',
        },
      ],
    });

    actionSheet.present();
  }

  private async delete(id: number, actionSheet: HTMLIonActionSheetElement) {
    const loading = await this.loadingController.create({
      message: 'Eliminando tarea...',
    });

    await loading.present();

    this.deleteTaskUseCase
      .execute(id)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => loading.dismiss()),
      )
      .subscribe({
        next: (deleted) => {
          if (deleted) {
            this.tasks.update((tasks) =>
              tasks.filter((task) => task.id !== id),
            );
            actionSheet.dismiss();
            this.openToast('Tarea eliminada con éxito', 'success');
          } else {
            this.openToast('No se pudo eliminar la tarea', 'warning');
          }
        },
        error: () => {
          this.openToast('Lo sentimos, hubo un error', 'danger');
        },
      });
  }

  private async changeStatus(
    id: number,
    status: ITask.Status,
    actionSheet: HTMLIonActionSheetElement,
  ) {
    const loading = await this.loadingController.create({
      message: 'Cambiando estado de la tarea...',
    });

    await loading.present();

    this.changeStatusTaskUseCase
      .execute(id, status)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => loading.dismiss()),
      )
      .subscribe({
        next: (updated) => {
          if (updated) {
            this.tasks.update((tasks) =>
              tasks.map((t) => (t.id === id ? { ...t, status } : t)),
            );
            actionSheet.dismiss();
            this.openToast('Tarea actualizada con éxito', 'success');
          } else {
            this.openToast('No se pudo actualizar la tarea', 'warning');
          }
        },
        error: () => {
          this.openToast('Lo sentimos, hubo un error', 'danger');
        },
      });
  }

  private async openToast(message: string, color: string) {
    const toast = await this.toastController.create({
      message: message,
      duration: 3000,
      position: 'top',
      color,
    });

    await toast.present();
  }
}
