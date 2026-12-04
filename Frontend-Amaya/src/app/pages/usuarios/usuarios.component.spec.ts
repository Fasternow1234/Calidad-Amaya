import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { UsuarioService } from '../../services/usuario.service';
import { UsuariosComponent } from './usuarios.component';

describe('UsuariosComponent', () => {
  it('associa el error de rol con el selector cuando falta seleccionarlo', async () => {
    await TestBed.configureTestingModule({
      imports: [UsuariosComponent],
      providers: [{
        provide: UsuarioService,
        useValue: {
          listarRoles: () => of([]),
          listar: () => of([])
        }
      }]
    }).compileComponents();

    const fixture = TestBed.createComponent(UsuariosComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.componentInstance.nuevo();
    fixture.componentInstance.guardar();
    fixture.detectChanges();

    const rol = fixture.nativeElement.querySelector('select[formControlName="idRol"]') as HTMLSelectElement;
    expect(rol.getAttribute('aria-invalid')).toBe('true');
    expect(rol.getAttribute('aria-describedby')).toBe('rol-error');
    expect(fixture.nativeElement.querySelector('#rol-error')?.textContent).toContain('Selecciona un rol');
  });

  it('muestra y oculta la contraseña del formulario', async () => {
    await TestBed.configureTestingModule({
      imports: [UsuariosComponent],
      providers: [{
        provide: UsuarioService,
        useValue: {
          listarRoles: () => of([]),
          listar: () => of([])
        }
      }]
    }).compileComponents();

    const fixture = TestBed.createComponent(UsuariosComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.componentInstance.nuevo();
    fixture.detectChanges();

    const password = fixture.nativeElement.querySelector('.password-field input') as HTMLInputElement;
    const toggle = fixture.nativeElement.querySelector('.toggle-password') as HTMLButtonElement;

    expect(password.type).toBe('password');
    toggle.click();
    fixture.detectChanges();
    expect(password.type).toBe('text');
    expect(toggle.getAttribute('aria-label')).toBe('Ocultar contraseña');

    toggle.click();
    fixture.detectChanges();
    expect(password.type).toBe('password');
  });
});
