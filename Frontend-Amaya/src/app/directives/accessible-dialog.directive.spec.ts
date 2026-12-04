import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AccessibleDialogDirective } from './accessible-dialog.directive';

@Component({
  standalone: true,
  imports: [AccessibleDialogDirective],
  template: `
    <section role="dialog" aria-modal="true" tabindex="-1" appAccessibleDialog>
      <button id="first" type="button">Primero</button>
      <button id="last" type="button">Último</button>
    </section>
  `
})
class DialogHostComponent {}

describe('AccessibleDialogDirective', () => {
  it('moves focus into the dialog, traps Tab, and restores focus on close', async () => {
    await TestBed.configureTestingModule({
      imports: [DialogHostComponent]
    }).compileComponents();

    const trigger = document.createElement('button');
    document.body.appendChild(trigger);
    trigger.focus();
    expect(document.activeElement).toBe(trigger);

    const fixture = TestBed.createComponent(DialogHostComponent);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();

    const first = fixture.nativeElement.querySelector('#first') as HTMLButtonElement;
    const last = fixture.nativeElement.querySelector('#last') as HTMLButtonElement;
    expect(document.activeElement).toBe(first);

    last.focus();
    last.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    expect(document.activeElement).toBe(first);

    fixture.destroy();
    expect(document.activeElement).toBe(trigger);
    fixture.nativeElement.remove();
    trigger.remove();
  });
});
