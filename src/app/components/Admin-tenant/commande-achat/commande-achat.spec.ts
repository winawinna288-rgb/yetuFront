import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommandeAchat } from './commande-achat';

describe('CommandeAchat', () => {
  let component: CommandeAchat;
  let fixture: ComponentFixture<CommandeAchat>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommandeAchat],
    }).compileComponents();

    fixture = TestBed.createComponent(CommandeAchat);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
