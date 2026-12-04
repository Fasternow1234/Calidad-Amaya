import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { AlmacenService } from '../../services/almacen.service';
import { CategoriaService } from '../../services/categoria.service';
import { ProductoService } from '../../services/producto.service';
import { ProductosComponent } from './productos.component';

describe('Ayuda del módulo de productos por rol', () => {
  async function crearComponente(rol: string) {
    await TestBed.configureTestingModule({
      imports: [ProductosComponent],
      providers: [
        { provide: AuthService, useValue: { usuario: () => ({ rol }) } },
        { provide: AlmacenService, useValue: { listarActivos: () => of([]) } },
        { provide: CategoriaService, useValue: { listarActivas: () => of([]) } },
        { provide: ProductoService, useValue: { listarActivos: () => of([]), listarTodos: () => of([]) } }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(ProductosComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture;
  }

  it('indica al vendedor que solo puede consultar el catálogo', async () => {
    const fixture = await crearComponente('VENDEDOR');
    const ayuda = fixture.nativeElement.querySelector('.module-help') as HTMLElement;

    expect(ayuda.textContent).toContain('no crear ni modificar productos');
    expect(ayuda.textContent).not.toContain('Registra cada producto');
  });

  it('indica a almacenero cómo registrar y administrar productos', async () => {
    const fixture = await crearComponente('ALMACENERO');
    const ayuda = fixture.nativeElement.querySelector('.module-help') as HTMLElement;

    expect(ayuda.textContent).toContain('Registra cada producto');
  });
});
