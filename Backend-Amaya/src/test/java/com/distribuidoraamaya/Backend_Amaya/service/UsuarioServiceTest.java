package com.distribuidoraamaya.Backend_Amaya.service;

import com.distribuidoraamaya.Backend_Amaya.dto.request.UsuarioRequest;
import com.distribuidoraamaya.Backend_Amaya.dto.response.UsuarioResponse;
import com.distribuidoraamaya.Backend_Amaya.entity.Rol;
import com.distribuidoraamaya.Backend_Amaya.entity.Usuario;
import com.distribuidoraamaya.Backend_Amaya.repository.RolRepository;
import com.distribuidoraamaya.Backend_Amaya.repository.UsuarioRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UsuarioServiceTest {

    @Mock UsuarioRepository usuarioRepository;
    @Mock RolRepository rolRepository;
    @Mock PasswordEncoder passwordEncoder;
    @InjectMocks UsuarioService usuarioService;

    @Test
    void crear_administradorNoPuedeCrearOtroAdministrador() {
        Rol administrador = rol(1L, "ADMINISTRADOR");
        when(usuarioRepository.findByNombreUsuario("admin")).thenReturn(Optional.of(usuario("admin", administrador)));
        when(rolRepository.findById(1L)).thenReturn(Optional.of(administrador));

        assertThrows(AccessDeniedException.class,
                () -> usuarioService.crear(solicitud(1L), "admin"));

        verify(usuarioRepository, never()).save(any(Usuario.class));
    }

    @Test
    void crear_administradorPuedeCrearVendedor() {
        Rol administrador = rol(1L, "ADMINISTRADOR");
        Rol vendedor = rol(2L, "VENDEDOR");
        when(usuarioRepository.findByNombreUsuario("admin")).thenReturn(Optional.of(usuario("admin", administrador)));
        when(rolRepository.findById(2L)).thenReturn(Optional.of(vendedor));
        when(usuarioRepository.findByNombreUsuario("nuevo")).thenReturn(Optional.empty());
        when(passwordEncoder.encode("ClaveSegura123")).thenReturn("hash");
        when(usuarioRepository.save(any(Usuario.class))).thenAnswer(invocation -> {
            Usuario nuevo = invocation.getArgument(0);
            nuevo.setId(3L);
            return nuevo;
        });

        UsuarioResponse response = usuarioService.crear(solicitud(2L), "admin");

        assertEquals("VENDEDOR", response.getRol());
        assertEquals("nuevo", response.getNombreUsuario());
    }

    @Test
    void actualizar_administradorNoPuedePromoverOtroUsuarioAAdministrador() {
        Rol administrador = rol(1L, "ADMINISTRADOR");
        Rol vendedor = rol(2L, "VENDEDOR");
        when(usuarioRepository.findById(4L)).thenReturn(Optional.of(usuario("vendedor", vendedor)));
        when(rolRepository.findById(1L)).thenReturn(Optional.of(administrador));
        when(usuarioRepository.findByNombreUsuario("admin")).thenReturn(Optional.of(usuario("admin", administrador)));

        assertThrows(AccessDeniedException.class,
                () -> usuarioService.actualizar(4L, solicitud(1L), "admin"));

        verify(usuarioRepository, never()).save(any(Usuario.class));
    }

    private UsuarioRequest solicitud(Long idRol) {
        UsuarioRequest request = new UsuarioRequest();
        request.setNombreUsuario("nuevo");
        request.setNombreEmpleado("Usuario de prueba");
        request.setPassword("ClaveSegura123");
        request.setIdRol(idRol);
        return request;
    }

    private Rol rol(Long id, String nombre) {
        return Rol.builder().id(id).nombre(nombre).build();
    }

    private Usuario usuario(String username, Rol rol) {
        return Usuario.builder()
                .id(4L)
                .nombreUsuario(username)
                .nombreEmpleado("Usuario de prueba")
                .password("hash")
                .estado(1)
                .rol(rol)
                .build();
    }
}
