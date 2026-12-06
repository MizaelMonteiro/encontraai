import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DetalhesPublicacao } from './detalhes-publicacao';

describe('DetalhesPublicacao', () => {
  let component: DetalhesPublicacao;
  let fixture: ComponentFixture<DetalhesPublicacao>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DetalhesPublicacao],
    }).compileComponents();

    fixture = TestBed.createComponent(DetalhesPublicacao);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
