import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AuthService } from '../../services/auth.service';
import { HomeComponent } from './home.component';

describe('HomeComponent keyboard navigation', () => {
  it('moves focus through sidebar buttons with arrows, Home, and End', async () => {
    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [{
        provide: AuthService,
        useValue: { usuario: signal(null) }
      }]
    }).compileComponents();

    const fixture = TestBed.createComponent(HomeComponent);
    const nav = document.createElement('nav');
    const buttons = Array.from({ length: 3 }, (_, index) => {
      const button = document.createElement('button');
      button.className = 'nav-item';
      button.textContent = `Módulo ${index + 1}`;
      nav.appendChild(button);
      return button;
    });
    document.body.appendChild(nav);
    nav.addEventListener('keydown', event =>
      fixture.componentInstance.manejarTeclasNavegacion(event as KeyboardEvent)
    );

    const move = (button: HTMLButtonElement, key: string): void => {
      button.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    };

    buttons[0].focus();
    move(buttons[0], 'ArrowDown');
    expect(document.activeElement).toBe(buttons[1]);
    move(buttons[1], 'End');
    expect(document.activeElement).toBe(buttons[2]);
    move(buttons[2], 'ArrowDown');
    expect(document.activeElement).toBe(buttons[0]);
    move(buttons[0], 'ArrowUp');
    expect(document.activeElement).toBe(buttons[2]);
    move(buttons[2], 'Home');
    expect(document.activeElement).toBe(buttons[0]);

    fixture.destroy();
    nav.remove();
  });
});
