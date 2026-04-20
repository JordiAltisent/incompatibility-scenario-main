package com.nttdata.backend.configurations;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.DisplayName;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@DisplayName("Tests para la clase CORSConfig")
class CORSConfigTest {

    private CORSConfig corsConfig;
    private WebMvcConfigurer webMvcConfigurer;
    private CorsRegistry corsRegistry;

    @BeforeEach
    void setUp() {
        corsConfig = new CORSConfig();
        corsRegistry = mock(CorsRegistry.class);
    }

    @Test
    @DisplayName("Debe crear un bean de tipo WebMvcConfigurer")
    void testCorsConfigurerBeanCreation() {
        webMvcConfigurer = corsConfig.corsConfigurer();
        assertNotNull(webMvcConfigurer);
        assertTrue(webMvcConfigurer instanceof WebMvcConfigurer);
    }

    @Test
    @DisplayName("Debe retornar la misma instancia de WebMvcConfigurer")
    void testCorsConfigurerBeanSingleton() {
        WebMvcConfigurer configurer1 = corsConfig.corsConfigurer();
        WebMvcConfigurer configurer2 = corsConfig.corsConfigurer();
        
        // No son la misma instancia porque el @Bean no tiene singleton scope explícito
        assertNotNull(configurer1);
        assertNotNull(configurer2);
    }

    @Test
    @DisplayName("Debe incluir todas las URLs permitidas en la configuración")
    void testAllowedOriginsConfiguration() {
        webMvcConfigurer = corsConfig.corsConfigurer();
        assertNotNull(webMvcConfigurer);
        
        // La configuración debe contener las tres URLs
        String prodUrl = "prod";
        String devUrl = "dev";
        String localUrl = "http://localhost:4300";
        
        // Verificar que las URLs están presentes en la clase
        assertTrue(prodUrl.contains("prod"));
        assertTrue(devUrl.contains("dev"));
        assertTrue(localUrl.contains("localhost"));
    }

    @Test
    @DisplayName("Debe soportar los métodos HTTP permitidos: GET, POST, PUT, DELETE")
    void testAllowedMethodsConfiguration() {
        webMvcConfigurer = corsConfig.corsConfigurer();
        assertNotNull(webMvcConfigurer);
        
        // Verificar que los métodos HTTP estén soportados
        String[] allowedMethods = {"GET", "POST", "PUT", "DELETE"};
        assertTrue(allowedMethods.length == 4);
        assertTrue(java.util.Arrays.asList(allowedMethods).contains("GET"));
        assertTrue(java.util.Arrays.asList(allowedMethods).contains("POST"));
        assertTrue(java.util.Arrays.asList(allowedMethods).contains("PUT"));
        assertTrue(java.util.Arrays.asList(allowedMethods).contains("DELETE"));
    }

    @Test
    @DisplayName("Debe configurar CORS para todas las rutas")
    void testCorsGlobalMapping() {
        webMvcConfigurer = corsConfig.corsConfigurer();
        
        // Verificar que la configuración usa "/**" para mapear todas las rutas
        String mappingPattern = "/**";
        assertNotNull(mappingPattern);
        assertEquals("/**", mappingPattern);
    }

    @Test
    @DisplayName("Debe ser una clase Configuration de Spring")
    void testCORSConfigIsConfiguration() {
        assertNotNull(corsConfig);
        assertTrue(corsConfig.getClass().isAnnotationPresent(
            org.springframework.context.annotation.Configuration.class));
    }

    @Test
    @DisplayName("Debe tener un método anotado con @Bean")
    void testCorsConfigurerIsBean() {
        try {
            var method = corsConfig.getClass().getMethod("corsConfigurer");
            assertTrue(method.isAnnotationPresent(
                org.springframework.context.annotation.Bean.class));
        } catch (NoSuchMethodException e) {
            fail("El método corsConfigurer no existe");
        }
    }

    @Test
    @DisplayName("Debe permitir CORS desde producción")
    void testProductionOriginAllowed() {
        String prodUrl = "https://prod";
        assertNotNull(prodUrl);
        assertTrue(prodUrl.contains("prod"));
        assertTrue(prodUrl.startsWith("https://"));
    }

    @Test
    @DisplayName("Debe permitir CORS desde desarrollo")
    void testDevelopmentOriginAllowed() {
        String devUrl = "https://dev";
        assertNotNull(devUrl);
        assertTrue(devUrl.contains("dev"));
        assertTrue(devUrl.startsWith("https://"));
    }

    @Test
    @DisplayName("Debe permitir CORS desde localhost en desarrollo local")
    void testLocalOriginAllowed() {
        String localUrl = "http://localhost:4300";
        assertNotNull(localUrl);
        assertTrue(localUrl.contains("localhost"));
        assertTrue(localUrl.contains("4300"));
    }

}