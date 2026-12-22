import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Homepages } from './home-page';

describe('Homepages', () => {
  let component: Homepages;
  let fixture: ComponentFixture<Homepages>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Homepages],
    }).compileComponents();

    fixture = TestBed.createComponent(Homepages);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
