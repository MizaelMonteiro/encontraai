import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DenunciarPublicacao } from './denunciar-publicacao';

describe('DenunciarPublicacao', () => {
  let component: DenunciarPublicacao;
  let fixture: ComponentFixture<DenunciarPublicacao>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DenunciarPublicacao],
    }).compileComponents();

    fixture = TestBed.createComponent(DenunciarPublicacao);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
