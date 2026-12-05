package com.distribuidoraamaya.Backend_Amaya.functional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;

import java.io.IOException;

import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

class PF14AdministrarLineasComprobanteSeleniumIT extends SeleniumTestBase {

    @Test
    void agregarYQuitarLinea_conservaUnaLineaMinima() throws IOException {
        WebDriverWait espera = prepararFormularioVenta();
        By lineas = By.cssSelector("app-nuevo-comprobante .linea-detalle");
        assertEquals(1, driver.findElements(lineas).size());

        driver.findElement(By.xpath(
                "//app-nuevo-comprobante//button[contains(@class,'btn-primary-sm')][contains(normalize-space(.),'Agregar')]"))
                .click();
        espera.until(ExpectedConditions.numberOfElementsToBe(lineas, 2));

        WebElement lineaNueva = driver.findElements(lineas).get(1);
        lineaNueva.findElement(By.cssSelector("button[aria-label*='Quitar']")).click();
        espera.until(ExpectedConditions.numberOfElementsToBe(lineas, 1));

        WebElement quitarUnicaLinea = driver.findElement(By.cssSelector(
                "app-nuevo-comprobante .linea-detalle button[aria-label*='Quitar']"));
        assertFalse(quitarUnicaLinea.isEnabled(),
                "El comprobante debe conservar al menos una línea de producto.");
        guardarCaptura("PF-14-lineas-comprobante.png");
    }
}
