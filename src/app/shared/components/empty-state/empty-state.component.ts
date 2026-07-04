import { Component, input, output } from '@angular/core';
import { IonButton, IonIcon, IonText } from '@ionic/angular/standalone';

@Component({
  selector: 'app-empty-state',
  templateUrl: './empty-state.component.html',
  styleUrls: ['./empty-state.component.scss'],
  imports: [IonIcon, IonButton, IonText],
})
export class EmptyStateComponent {
  public eventRefresh = output();

  public text = input.required<string>();
  public description = input.required<string>();
}
