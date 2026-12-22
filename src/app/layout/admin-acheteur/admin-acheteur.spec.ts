import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminAcheteur } from './admin-acheteur';

describe('AdminAcheteur', () => {
  let component: AdminAcheteur;
  let fixture: ComponentFixture<AdminAcheteur>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminAcheteur],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminAcheteur);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
