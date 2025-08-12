import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminMetricCardComponent } from './admin-metric-card.component';

describe('AdminMetricCardComponent', () => {
  let component: AdminMetricCardComponent;
  let fixture: ComponentFixture<AdminMetricCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminMetricCardComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminMetricCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
