import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Inventor } from './inventor';

describe('Inventor', () => {
  let component: Inventor;
  let fixture: ComponentFixture<Inventor>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Inventor],
    }).compileComponents();

    fixture = TestBed.createComponent(Inventor);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
