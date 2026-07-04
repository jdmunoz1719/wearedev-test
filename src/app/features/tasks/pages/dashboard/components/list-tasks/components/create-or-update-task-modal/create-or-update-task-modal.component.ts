import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonDatetime,
  IonDatetimeButton,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonModal,
  IonTextarea,
  IonTitle,
  IonToolbar,
  LoadingController,
  ModalController,
  ToastController
} from '@ionic/angular/standalone';
import { finalize } from 'rxjs';
import { ITask } from 'src/app/features/tasks/core/domain/interfaces/task.interface';
import { CreateTaskUseCase } from 'src/app/features/tasks/core/domain/use-cases/create-task.use-case';
import { UpdateTaskUseCase } from 'src/app/features/tasks/core/domain/use-cases/update-task.use-case';
import { addHoursDate, toLocalISOString } from 'src/app/shared/utils/date';
import { customCounterRemainingFormatter } from 'src/app/shared/utils/formatters';

@Component({
  selector: 'app-create-or-update-task-modal',
  templateUrl: './create-or-update-task-modal.component.html',
  styleUrls: ['./create-or-update-task-modal.component.scss'],
  imports: [
    ReactiveFormsModule,
    IonDatetimeButton,
    IonDatetime,
    IonTextarea,
    IonToolbar,
    IonContent,
    IonButtons,
    IonHeader,
    IonButton,
    IonTitle,
    IonInput,
    IonItem,
    IonModal,
    IonLabel,
  ],
})
export class CreateOrUpdateTaskModalComponent implements OnInit {
  private createTaskUseCase = inject(CreateTaskUseCase);
  private loadingController = inject(LoadingController);
  private updateTaskUseCase = inject(UpdateTaskUseCase);
  private modalController = inject(ModalController);
  private toastController = inject(ToastController);
  private formBuilder = inject(FormBuilder);
  private destroyRef = inject(DestroyRef);

  public customCounterRemainingFormatter = customCounterRemainingFormatter;

  public task?: ITask.Item;

  public taskForm!: FormGroup;

  public minDate = toLocalISOString(new Date());

  ngOnInit() {
    this.initForm();
  }

  private initForm() {
    const dueDateDefault = addHoursDate(new Date(), ITask.HOURS_NEXT_TO_EXPIRE);

    this.taskForm = this.formBuilder.group({
      createdBy: [
        { value: this.task?.createdBy || '', disabled: !!this.task?.createdBy },
        [Validators.required, Validators.maxLength(100)],
      ],
      title: [
        this.task?.title || '',
        [Validators.required, Validators.maxLength(100)],
      ],
      description: [this.task?.description || '', [Validators.maxLength(200)]],
      dueDate: [
        this.task?.dueDate || toLocalISOString(dueDateDefault),
        [Validators.required],
      ],
    });
  }

  cancel() {
    this.modalController.dismiss(null);
  }

  executeCreateOrUpdate() {
    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      return;
    }

    const taskForm = this.taskForm.value;

    const task = {
      description: taskForm.description,
      dueDate: taskForm.dueDate,
      title: taskForm.title,
    };

    if (this.task?.id) {
      this.update(this.task.id, task);
    } else {
      this.create({ ...task, createdBy: taskForm.createdBy });
    }
  }

  private async create(task: ITask.CreateRequest) {
    const loading = await this.loadingController.create({
      message: 'Creando tarea...',
    });
    loading.present();

    this.createTaskUseCase
      .execute(task)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => loading.dismiss()),
      )
      .subscribe({
        next: async (createdTask) => {
          this.modalController.dismiss(createdTask);

          this.openToast('Tarea creada con éxito', 'success');
        },
        error: () => this.openToast('Lo sentimos, hubo un error', 'danger'),
      });
  }

  private async update(id: number, task: ITask.UpdateRequest) {
    const loading = await this.loadingController.create({
      message: 'Actualizando tarea...',
    });
    loading.present();

    this.updateTaskUseCase
      .execute(id, task)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => loading.dismiss()),
      )
      .subscribe({
        next: async (updated) => {
          if (updated) {
            this.modalController.dismiss(task);
            this.openToast('Tarea actualizada con éxito', 'success');
          } else {
            this.openToast('Noo se pudfo actualizar la tarea', 'warning');
          }
        },
        error: () => this.openToast('Lo sentimos, hubo un error', 'danger'),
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
