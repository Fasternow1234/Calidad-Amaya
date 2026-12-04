import { DOCUMENT } from '@angular/common';
import { AfterViewInit, Directive, ElementRef, HostListener, Injector, OnDestroy, afterNextRender, inject } from '@angular/core';

@Directive({
  selector: '[appAccessibleDialog]',
  standalone: true
})
export class AccessibleDialogDirective implements AfterViewInit, OnDestroy {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly previousFocus = this.getActiveElement();

  ngAfterViewInit(): void {
    afterNextRender(() => {
      if (!this.element.nativeElement.isConnected) return;
      const firstFocusable = this.getFocusableElements()[0];
      (firstFocusable ?? this.element.nativeElement).focus();
    }, { injector: this.injector });
  }

  ngOnDestroy(): void {
    if (this.previousFocus?.isConnected && !this.previousFocus.hasAttribute('disabled')) {
      this.previousFocus.focus();
    }
  }

  @HostListener('keydown', ['$event'])
  trapTabKey(event: KeyboardEvent): void {
    if (event.key !== 'Tab') return;

    const focusable = this.getFocusableElements();
    if (focusable.length === 0) {
      event.preventDefault();
      this.element.nativeElement.focus();
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = this.document.activeElement;

    if (!this.element.nativeElement.contains(active)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    } else if (event.shiftKey && (active === first || active === this.element.nativeElement)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  private getFocusableElements(): HTMLElement[] {
    const selector = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    return Array.from(this.element.nativeElement.querySelectorAll<HTMLElement>(selector))
      .filter(element =>
        !element.hasAttribute('hidden') &&
        element.getAttribute('aria-hidden') !== 'true' &&
        element.getAttribute('type') !== 'hidden' &&
        !element.closest('[hidden], [inert]')
      );
  }

  private getActiveElement(): HTMLElement | null {
    const active = this.document.activeElement as HTMLElement | null;
    return active && active !== this.document.body ? active : null;
  }
}
