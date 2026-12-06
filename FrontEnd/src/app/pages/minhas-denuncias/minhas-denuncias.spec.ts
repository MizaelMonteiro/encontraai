import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MinhasDenuncias } from './minhas-denuncias';

describe('MinhasDenuncias', () => {
  let component: MinhasDenuncias;
  let fixture: ComponentFixture<MinhasDenuncias>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MinhasDenuncias],
    }).compileComponents();

    fixture = TestBed.createComponent(MinhasDenuncias);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
