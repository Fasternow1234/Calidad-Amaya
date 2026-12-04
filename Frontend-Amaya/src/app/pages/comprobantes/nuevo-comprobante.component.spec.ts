import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { ClienteService } from '../../services/cliente.service';
import { ComprobanteService } from '../../services/comprobante.service';
import { ProductoService } from '../../services/producto.service';
import { ProveedorService } from '../../services/proveedor.service';
import { NuevoComprobanteComponent } from './nuevo-comprobante.component';

describe('NuevoComprobanteComponent por rol', () => {
  async function crearComponente(rol: string, alListarClientes: () => void) {
    await TestBed.configureTestingModule({
      imports: [NuevoComprobanteComponent],
      providers: [
        { provide: AuthService, useValue: { usuario: () => ({ rol }) } },
        { provide: ClienteService, useValue: { listarActivos: () => { alListarClientes(); return of([]); } } },
        { provide: ComprobanteService, useValue: {} },
        { provide: ProductoService, useValue: { listarActivos: () => of([]) } },
        { provide: ProveedorService, useValue: { listarActivos: () => of([]) } }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(NuevoComprobanteComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture.componentInstance;
  }

  it('no consulta clientes para el almacenero y conserva la compra como entrada', async () => {
    let llamadasClientes = 0;
    const component = await crearComponente('ALMACENERO', () => llamadasClientes++);

    expect(llamadasClientes).toBe(0);
    expect(component.form.controls.tipo.value).toBe('COMPRA');
    expect(component.errorMsg()).toBeNull();
  });

  it('sigue cargando clientes para el vendedor', async () => {
    let llamadasClientes = 0;
    await crearComponente('VENDEDOR', () => llamadasClientes++);

    expect(llamadasClientes).toBe(1);
  });
});
