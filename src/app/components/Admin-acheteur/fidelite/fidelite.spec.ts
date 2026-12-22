import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Fidelite } from './fidelite';

describe('Fidelite', () => {
  let component: Fidelite;
  let fixture: ComponentFixture<Fidelite>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Fidelite],
    }).compileComponents();

    fixture = TestBed.createComponent(Fidelite);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
