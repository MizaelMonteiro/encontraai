import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EditarPublicacao } from './editar-publicacao';

describe('EditarPublicacao', () => {
  let component: EditarPublicacao;
  let fixture: ComponentFixture<EditarPublicacao>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditarPublicacao],
    }).compileComponents();

    fixture = TestBed.createComponent(EditarPublicacao);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
