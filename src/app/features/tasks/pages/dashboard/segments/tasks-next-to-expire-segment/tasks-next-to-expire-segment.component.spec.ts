import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { TasksNextToExpireComponent } from './tasks-next-to-expire-segment.component';

describe('TasksNextToExpireComponent', () => {
  let component: TasksNextToExpireComponent;
  let fixture: ComponentFixture<TasksNextToExpireComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ TasksNextToExpireComponent ],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(TasksNextToExpireComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
