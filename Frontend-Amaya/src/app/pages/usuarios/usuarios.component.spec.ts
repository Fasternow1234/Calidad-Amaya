import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { UsuarioService } from '../../services/usuario.service';
import { Rol } from '../../models/usuario.models';
import { UsuariosComponent } from './usuarios.component';

describe('UsuariosComponent', () => {
  async function crearComponente(roles: Rol[] = []) {
    await TestBed.configureTestingModule({
      imports: [UsuariosComponent],
      providers: [
        {
          provide: AuthService,
          useValue: { usuario: () => ({ rol: 'ADMINISTRADOR' }) }
        },
        {
          provide: UsuarioService,
          useValue: {
            listarRoles: () => of(roles),
            listar: () => of([])
          }
        }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(UsuariosComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture;
  }

  it('associa el error de rol con el selector cuando falta seleccionarlo', async () => {
    const fixture = await crearComponente();
    fixture.componentInstance.nuevo();
    fixture.componentInstance.guardar();
    fixture.detectChanges();

    const rol = fixture.nativeElement.querySelector('select[formControlName="idRol"]') as HTMLSelectElement;
    expect(rol.getAttribute('aria-invalid')).toBe('true');
    expect(rol.getAttribute('aria-describedby')).toBe('rol-error');
    expect(fixture.nativeElement.querySelector('#rol-error')?.textContent).toContain('Selecciona un rol');
  });

  it('muestra ejemplos del tipo de dato esperado en los campos de usuario', async () => {
    const fixture = await crearComponente();
    fixture.componentInstance.nuevo();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[formControlName="nombreEmpleado"]')?.placeholder)
      .toBe('Ej: Juan Pérez García');
    expect(fixture.nativeElement.querySelector('[formControlName="nombreUsuario"]')?.placeholder)
      .toBe('Ej: jperez');
    expect(fixture.nativeElement.querySelector('[formControlName="email"]')?.placeholder)
      .toBe('Ej: juan@empresa.com');
  });

  it('no ofrece el rol administrador al crear una cuenta como administrador', async () => {
    const fixture = await crearComponente([
      { id: 1, nombre: 'ADMINISTRADOR', descripcion: null },
      { id: 2, nombre: 'ALMACENERO', descripcion: null },
      { id: 3, nombre: 'VENDEDOR', descripcion: null }
    ]);
    fixture.componentInstance.nuevo();
    fixture.detectChanges();

    const opciones = Array.from(
      (fixture.nativeElement.querySelector('select[formControlName="idRol"]') as HTMLSelectElement).options
    ).map(option => option.textContent?.trim());

    expect(opciones).not.toContain('ADMINISTRADOR');
    expect(opciones).toContain('ALMACENERO');
    expect(opciones).toContain('VENDEDOR');
  });

  it('muestra y oculta la contraseña del formulario', async () => {
    const fixture = await crearComponente();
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
