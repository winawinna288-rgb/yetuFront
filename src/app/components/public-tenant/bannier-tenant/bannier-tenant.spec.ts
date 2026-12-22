import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BannierTenantComponent } from './bannier-tenant';

describe('BannierTenantComponent', () => {
  let component: BannierTenantComponent;
  let fixture: ComponentFixture<BannierTenantComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BannierTenantComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BannierTenantComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
