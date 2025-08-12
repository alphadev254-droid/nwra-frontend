import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DistributionGraphComponent } from './distribution-graph-component';

describe('DistributionGraphComponent', () => {
  let component: DistributionGraphComponent;
  let fixture: ComponentFixture<DistributionGraphComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DistributionGraphComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DistributionGraphComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
