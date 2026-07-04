import { Component, signal } from '@angular/core';
import {
  IonHeader,
  IonLabel,
  IonSegment,
  IonSegmentButton,
  IonSegmentContent,
  IonSegmentView,
  IonTitle,
  IonToolbar
} from '@ionic/angular/standalone';
import { AllTasksSegmentComponent } from './segments/all-tasks-segment/all-tasks-segment.component';
import { TasksNextToExpireSegmentComponent } from './segments/tasks-next-to-expire-segment/tasks-next-to-expire-segment.component';

@Component({
  selector: 'app-dashboard-tasks',
  templateUrl: 'dashboard-tasks.page.html',
  styleUrls: ['dashboard-tasks.page.scss'],
  imports: [
    TasksNextToExpireSegmentComponent,
    AllTasksSegmentComponent,
    IonSegmentContent,
    IonSegmentButton,
    IonSegmentView,
    IonSegment,
    IonToolbar,
    IonHeader,
    IonTitle,
    IonLabel,
  ],
})
export class DashboardTasksPage {
  public segmentedSelected = signal('all');

  changeSegment(event: CustomEvent) {
    this.segmentedSelected.set(event.detail.value);
  }
}
