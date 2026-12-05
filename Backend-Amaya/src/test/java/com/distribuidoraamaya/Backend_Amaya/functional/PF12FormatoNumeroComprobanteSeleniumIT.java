package com.distribuidoraamaya.Backend_Amaya.functional;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.io.IOException;

import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

class PF12FormatoNumeroComprobanteSeleniumIT extends SeleniumTestBase {

    @Test
    void seleccionarBoletaYCorrelativo_actualizaNumeroPreview() throws IOException {
        WebDriverWait espera = prepararFormularioVenta();

        espera.until(ExpectedConditions.elementToBeClickable(By.xpath(
                "//app-nuevo-comprobante//button[contains(@class,'segmento-btn')][.//strong[normalize-space()='Boleta']]")))
                .click();
        escribir(By.id("correlativo"), "42");

        WebElement numeroPreview = driver.findElement(By.cssSelector(".preview-numero strong"));
        espera.until(ExpectedConditions.textToBePresentInElement(numeroPreview, "B001-00000042"));
        assertEquals("B001-00000042", numeroPreview.getText().trim());
        guardarCaptura("PF-12-formato-numero-boleta.png");
    }
}
