package com.distribuidoraamaya.Backend_Amaya.functional;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.io.IOException;
import java.time.Duration;
import java.util.List;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

class PF11CrearCategoriaDeportesSeleniumIT extends SeleniumTestBase {

    private String nombreCategoria;
    private boolean guardadoIntentado;
    private boolean creacionConfirmada;

    @Test
    void crearCategoriaDeportes_apareceEnElListado() throws IOException {
        WebDriverWait espera = iniciarNavegador();
        nombreCategoria = "Deportes PF11-" + System.currentTimeMillis();

        try {
            iniciarSesion(espera);

            espera.until(ExpectedConditions.elementToBeClickable(menu("Categorías"))).click();
            espera.until(ExpectedConditions.visibilityOfElementLocated(By.cssSelector("app-categorias")));
            espera.until(ExpectedConditions.elementToBeClickable(By.xpath(
                    "//app-categorias//button[contains(@class,'btn-primary') and contains(normalize-space(.),'Nueva categoría')]")))
                    .click();

            WebElement nombre = espera.until(ExpectedConditions.visibilityOfElementLocated(
                    By.cssSelector("app-categorias input#nombre")));
            escribir(nombre, nombreCategoria);
            guardadoIntentado = true;
            driver.findElement(By.xpath(
                    "//app-categorias//button[@type='submit' and contains(normalize-space(.),'Guardar')]"))
                    .click();

            WebElement mensaje = espera.until(ExpectedConditions.visibilityOfElementLocated(
                    By.cssSelector("app-categorias .toast.toast-success .toast-mensaje")));
            assertEquals("Categoría creada correctamente", mensaje.getText().trim());
            creacionConfirmada = true;

            espera.until(ExpectedConditions.visibilityOfElementLocated(filaCategoria()));
            guardarCaptura("PF-11-crear-categoria-deportes.png");
        } catch (RuntimeException | AssertionError error) {
            guardarCaptura("PF-11-crear-categoria-deportes-fallida.png");
            throw error;
        }
    }

    @AfterEach
    void limpiarCategoriaCreada() {
        if (!guardadoIntentado || driver == null) {
            return;
        }

        WebDriverWait espera = new WebDriverWait(driver, Duration.ofSeconds(10));
        espera.until(ExpectedConditions.visibilityOfElementLocated(By.cssSelector("app-categorias")));
        List<WebElement> filas = driver.findElements(filaCategoria());
        if (filas.isEmpty() && creacionConfirmada) {
            filas = List.of(espera.until(ExpectedConditions.visibilityOfElementLocated(filaCategoria())));
        }
        if (filas.isEmpty()) {
            return;
        }

        filas.get(0).findElement(By.cssSelector("button[aria-label='Eliminar categoría']")).click();
        espera.until(ExpectedConditions.elementToBeClickable(By.xpath(
                "//div[@role='dialog']//button[normalize-space()='Sí, eliminar']"))).click();
        espera.until(ExpectedConditions.invisibilityOfElementLocated(filaCategoria()));
    }

    private By filaCategoria() {
        return By.xpath("//app-categorias//table[contains(@class,'tabla')]//tbody//tr"
                + "[.//span[contains(@class,'nombre') and normalize-space()='" + nombreCategoria + "']]");
    }
}
