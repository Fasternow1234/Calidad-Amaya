package com.distribuidoraamaya.Backend_Amaya.functional;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.io.IOException;

import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import org.openqa.selenium.support.ui.Select;
import org.openqa.selenium.support.ui.WebDriverWait;

class PF13CambiarTipoOperacionSeleniumIT extends SeleniumTestBase {

    @Test
    void cambiarEntreCompraYVenta_actualizaCampoDeTercero() throws IOException {
        WebDriverWait espera = prepararFormularioVenta();
        Select tipoOperacion = new Select(driver.findElement(By.id("tipo")));

        tipoOperacion.selectByValue("COMPRA");
        espera.until(d -> !d.findElements(By.id("idProveedor")).isEmpty());
        assertTrue(driver.findElement(By.id("idProveedor")).isDisplayed(),
                "Una compra debe permitir seleccionar al proveedor.");
        assertFalse(driver.findElements(By.id("idCliente")).stream().anyMatch(elemento -> elemento.isDisplayed()),
                "Una compra no debe mostrar el selector de cliente.");

        tipoOperacion.selectByValue("VENTA");
        espera.until(d -> !d.findElements(By.id("idCliente")).isEmpty());
        assertTrue(driver.findElement(By.id("idCliente")).isDisplayed(),
                "Una venta debe permitir seleccionar al cliente.");
        assertFalse(driver.findElements(By.id("idProveedor")).stream().anyMatch(elemento -> elemento.isDisplayed()),
                "Una venta no debe mostrar el selector de proveedor.");
        guardarCaptura("PF-13-cambio-tipo-operacion.png");
    }
}
