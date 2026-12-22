import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RegisterAcheteur } from './register-acheteur';

describe('RegisterAcheteur', () => {
  let component: RegisterAcheteur;
  let fixture: ComponentFixture<RegisterAcheteur>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegisterAcheteur],
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterAcheteur);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
