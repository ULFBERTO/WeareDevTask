import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RegisterChildPage } from './register-child.page';

describe('RegisterChildPage', () => {
  let component: RegisterChildPage;
  let fixture: ComponentFixture<RegisterChildPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(RegisterChildPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
