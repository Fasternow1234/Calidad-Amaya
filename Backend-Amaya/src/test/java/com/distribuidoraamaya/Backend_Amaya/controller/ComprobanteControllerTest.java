package com.distribuidoraamaya.Backend_Amaya.controller;

import com.distribuidoraamaya.Backend_Amaya.dto.request.ComprobanteRequest;
import com.distribuidoraamaya.Backend_Amaya.dto.response.ComprobanteResponse;
import com.distribuidoraamaya.Backend_Amaya.service.ComprobanteService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ComprobanteControllerTest {

    @Mock
    private ComprobanteService comprobanteService;

    @InjectMocks
    private ComprobanteController comprobanteController;

    @Test
    void listar_filtraComprasParaAlmaceneroYVentasParaVendedor() {
        ComprobanteResponse compra = ComprobanteResponse.builder().tipo("COMPRA").build();
        ComprobanteResponse venta = ComprobanteResponse.builder().tipo("VENTA").build();
        when(comprobanteService.listar()).thenReturn(List.of(compra, venta));

        assertEquals(List.of(compra), comprobanteController.listar(usuario("ALMACENERO")).getBody());
        assertEquals(List.of(venta), comprobanteController.listar(usuario("VENDEDOR")).getBody());
    }

    @Test
    void crear_permiteSoloLaOperacionCorrespondienteAlRol() {
        ComprobanteRequest compra = solicitud("COMPRA");
        ComprobanteRequest venta = solicitud("VENTA");
        when(comprobanteService.crear(compra)).thenReturn(ComprobanteResponse.builder().tipo("COMPRA").build());
        when(comprobanteService.crear(venta)).thenReturn(ComprobanteResponse.builder().tipo("VENTA").build());

        assertEquals(200, comprobanteController.crear(compra, usuario("ALMACENERO")).getStatusCode().value());
        assertEquals(200, comprobanteController.crear(venta, usuario("VENDEDOR")).getStatusCode().value());
        verify(comprobanteService).crear(compra);
        verify(comprobanteService).crear(venta);
    }

    @Test
    void crear_rechazaVentasParaAlmaceneroYComprasParaVendedor() {
        assertThrows(AccessDeniedException.class,
                () -> comprobanteController.crear(solicitud("VENTA"), usuario("ALMACENERO")));
        assertThrows(AccessDeniedException.class,
                () -> comprobanteController.crear(solicitud("COMPRA"), usuario("VENDEDOR")));

        verifyNoInteractions(comprobanteService);
    }

    private UserDetails usuario(String rol) {
        return User.withUsername("usuario")
                .password("")
                .roles(rol)
                .build();
    }

    private ComprobanteRequest solicitud(String tipo) {
        ComprobanteRequest request = new ComprobanteRequest();
        request.setTipo(tipo);
        return request;
    }
}
