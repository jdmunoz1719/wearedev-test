import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DashboardTasksPage } from './dashboard-tasks.page';

describe('DashboardTasksPage', () => {
  let component: DashboardTasksPage;
  let fixture: ComponentFixture<DashboardTasksPage>;

  beforeEach(async () => {
    fixture = TestBed.createComponent(DashboardTasksPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
