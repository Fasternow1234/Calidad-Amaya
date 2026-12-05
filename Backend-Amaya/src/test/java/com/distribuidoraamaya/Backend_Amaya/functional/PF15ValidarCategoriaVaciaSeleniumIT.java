package com.distribuidoraamaya.Backend_Amaya.functional;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.io.IOException;

import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

class PF15ValidarCategoriaVaciaSeleniumIT extends SeleniumTestBase {

    @Test
    void guardarCategoriaSinNombre_muestraValidacionObligatoria() throws IOException {
        WebDriverWait espera = iniciarNavegador();
        iniciarSesion(espera);

        espera.until(ExpectedConditions.elementToBeClickable(By.xpath(
                "//button[contains(@class,'nav-item')][.//span[contains(normalize-space(),'Categor')]]"))).click();
        espera.until(ExpectedConditions.visibilityOfElementLocated(By.cssSelector("app-categorias")));
        driver.findElement(By.xpath(
                "//app-categorias//button[contains(@class,'btn-primary') and contains(normalize-space(.),'Nueva categor')]"))
                .click();
        espera.until(ExpectedConditions.visibilityOfElementLocated(By.cssSelector("app-categorias input#nombre")));
        driver.findElement(By.xpath(
                "//app-categorias//button[@type='submit' and contains(normalize-space(.),'Guardar')]"))
                .click();

        String mensaje = espera.until(ExpectedConditions.visibilityOfElementLocated(
                By.cssSelector("app-categorias form small.error[role='alert']"))).getText().trim();
        assertEquals("El nombre es obligatorio", mensaje);
        guardarCaptura("PF-15-validacion-categoria-vacia.png");
    }
}
