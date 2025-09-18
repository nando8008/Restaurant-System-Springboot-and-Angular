import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmpMenuComponent } from './emp-menu.component';

describe('EmpMenuComponent', () => {
  let component: EmpMenuComponent;
  let fixture: ComponentFixture<EmpMenuComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmpMenuComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EmpMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
