import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BarCategories } from './bar-categories';

describe('BarCategories', () => {
  let component: BarCategories;
  let fixture: ComponentFixture<BarCategories>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BarCategories],
    }).compileComponents();

    fixture = TestBed.createComponent(BarCategories);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
