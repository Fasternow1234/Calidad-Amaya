import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';
import { UsuarioService } from '../../services/usuario.service';
import { Rol, Usuario } from '../../models/usuario.models';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './usuarios.component.html',
  styleUrl: './usuarios.component.css'
})
export class UsuariosComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly usuarioService = inject(UsuarioService);

  readonly usuarios = signal<Usuario[]>([]);
  readonly roles = signal<Rol[]>([]);
  readonly cargando = signal(true);
  readonly guardando = signal(false);
  readonly formularioVisible = signal(false);
  readonly editando = signal<Usuario | null>(null);
  readonly mostrarInactivos = signal(false);
  readonly showPassword = signal(false);
  readonly mensaje = signal<string | null>(null);
  readonly error = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    nombreEmpleado: ['', [Validators.required, Validators.maxLength(100)]],
    nombreUsuario: ['', [Validators.required, Validators.maxLength(50)]],
    email: ['', [Validators.email, Validators.maxLength(150)]],
    idRol: [0, [Validators.required, Validators.min(1)]],
    password: ['', [Validators.minLength(8), Validators.maxLength(72)]]
  });

  ngOnInit(): void {
    this.cargar();
  }

  get usuariosVisibles(): Usuario[] {
    return this.usuarios().filter(u => this.mostrarInactivos() || u.estado === 1);
  }

  get rolesDisponibles(): Rol[] {
    const esAdministrador = this.authService.usuario()?.rol === 'ADMINISTRADOR';
    const editandoAdministrador = this.editando()?.rol === 'ADMINISTRADOR';
    return this.roles().filter(rol =>
      !esAdministrador || rol.nombre !== 'ADMINISTRADOR' || editandoAdministrador
    );
  }

  cargar(): void {
    this.cargando.set(true);
    this.usuarioService.listarRoles().subscribe({
      next: roles => {
        this.roles.set(roles);
        this.usuarioService.listar().subscribe({
          next: usuarios => this.usuarios.set(usuarios),
          error: err => {
            this.mostrarError(err);
            this.cargando.set(false);
          },
          complete: () => this.cargando.set(false)
        });
      },
      error: err => {
        this.mostrarError(err);
        this.cargando.set(false);
      }
    });
  }

  nuevo(): void {
    this.editando.set(null);
    this.showPassword.set(false);
    this.mensaje.set(null);
    this.error.set(null);
    this.form.reset({ nombreEmpleado: '', nombreUsuario: '', email: '', idRol: 0, password: '' });
    this.form.controls.password.setValidators([Validators.required, Validators.minLength(8), Validators.maxLength(72)]);
    this.form.controls.password.updateValueAndValidity();
    this.formularioVisible.set(true);
  }

  editar(usuario: Usuario): void {
    this.editando.set(usuario);
    this.showPassword.set(false);
    this.mensaje.set(null);
    this.error.set(null);
    this.form.reset({
      nombreEmpleado: usuario.nombreEmpleado,
      nombreUsuario: usuario.nombreUsuario,
      email: usuario.email ?? '',
      idRol: usuario.idRol,
      password: ''
    });
    this.form.controls.password.setValidators([Validators.minLength(8), Validators.maxLength(72)]);
    this.form.controls.password.updateValueAndValidity();
    this.formularioVisible.set(true);
  }

  cancelar(): void {
    this.formularioVisible.set(false);
    this.editando.set(null);
    this.showPassword.set(false);
    this.error.set(null);
  }

  togglePassword(): void {
    this.showPassword.update(visible => !visible);
  }

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const request = {
      ...v,
      idRol: Number(v.idRol),
      email: v.email.trim() || null,
      password: v.password || null
    };
    this.guardando.set(true);
    this.error.set(null);
    const usuario = this.editando();
    const peticion = usuario
      ? this.usuarioService.actualizar(usuario.id, request)
      : this.usuarioService.crear(request);
    peticion.subscribe({
      next: resultado => {
        this.usuarios.update(lista => {
          const actualizada = lista.filter(u => u.id !== resultado.id);
          return [...actualizada, resultado].sort((a, b) => a.nombreEmpleado.localeCompare(b.nombreEmpleado));
        });
        this.mensaje.set(usuario ? 'Usuario actualizado correctamente.' : 'Usuario creado correctamente.');
        this.cancelar();
      },
      error: err => this.mostrarError(err),
      complete: () => this.guardando.set(false)
    });
  }

  cambiarEstado(usuario: Usuario): void {
    const nuevoEstado = usuario.estado === 1 ? 0 : 1;
    const accion = nuevoEstado === 1 ? 'reactivar' : 'desactivar';
    if (!confirm(`¿Deseas ${accion} la cuenta de ${usuario.nombreEmpleado}?`)) return;
    this.usuarioService.cambiarEstado(usuario.id, nuevoEstado).subscribe({
      next: actualizado => {
        this.usuarios.update(lista => lista.map(u => u.id === actualizado.id ? actualizado : u));
        this.mensaje.set(`Cuenta ${nuevoEstado === 1 ? 'reactivada' : 'desactivada'} correctamente.`);
      },
      error: err => this.mostrarError(err)
    });
  }

  private mostrarError(err: HttpErrorResponse): void {
    this.error.set(err.error?.message ?? 'No se pudo completar la operación. Revisa los datos e inténtalo nuevamente.');
    this.guardando.set(false);
  }
}
