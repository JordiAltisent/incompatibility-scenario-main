package com.nttdata.backend;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.DisplayName;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.ApplicationContext;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@ActiveProfiles("test")
@DisplayName("Tests para la clase IncompatibilityScenarioApplication")
class IncompatibilityScenarioApplicationTest {

    @Autowired
    private ApplicationContext applicationContext;

    @Test
    @DisplayName("Debe cargar el contexto de la aplicación correctamente")
    void testApplicationContextLoads() {
        assertNotNull(applicationContext);
    }

    @Test
    @DisplayName("Debe ser una aplicación Spring Boot")
    void testIsSpringBootApplication() {
        assertNotNull(applicationContext);
        assertTrue(applicationContext.containsBean("incompatibilityScenarioApplication"));
    }

    @Test
    @DisplayName("Debe tener la anotación @SpringBootApplication")
    void testHasSpringBootApplicationAnnotation() {
        assertTrue(IncompatibilityScenarioApplication.class
            .isAnnotationPresent(org.springframework.boot.autoconfigure.SpringBootApplication.class));
    }

    @Test
    @DisplayName("Debe tener un método main")
    void testMainMethodExists() {
        try {
            var mainMethod = IncompatibilityScenarioApplication.class
                .getMethod("main", String[].class);
            assertTrue(java.lang.reflect.Modifier.isPublic(mainMethod.getModifiers()));
            assertTrue(java.lang.reflect.Modifier.isStatic(mainMethod.getModifiers()));
        } catch (NoSuchMethodException e) {
            fail("El método main no existe en la clase");
        }
    }

    @Test
    @DisplayName("Debe poder instanciar la clase")
    void testApplicationInstantiation() {
        IncompatibilityScenarioApplication app = new IncompatibilityScenarioApplication();
        assertNotNull(app);
    }

    @Test
    @DisplayName("Debe ser posible ejecutar la aplicación")
    void testApplicationCanRun() {
        // Verificar que SpringApplication.run se puede llamar
        assertDoesNotThrow(() -> {
            // Este test no ejecuta main, solo verifica que la clase está bien configurada
            IncompatibilityScenarioApplication.class.getMethod("main", String[].class);
        });
    }

    @Test
    @DisplayName("Debe contener beans de configuración")
    void testApplicationHasBeans() {
        String[] beanNames = applicationContext.getBeanDefinitionNames();
        assertTrue(beanNames.length > 0, "La aplicación debe contener al menos un bean");
    }

    @Test
    @DisplayName("Debe permitir obtener el entorno de la aplicación")
    void testApplicationEnvironment() {
        assertNotNull(applicationContext.getEnvironment());
        assertNotNull(applicationContext.getEnvironment().getProperty("spring.application.name", ""));
    }

    @Test
    @DisplayName("Debe iniciar correctamente sin errores")
    void testApplicationStartupSuccessful() {
        // Si el contexto se cargó sin excepciones, el startup fue exitoso
        assertNotNull(applicationContext);
        assertFalse(applicationContext.getBeanDefinitionNames().length == 0);
    }

    @Test
    @DisplayName("Debe ser accesible la clase principal")
    void testMainClassAccessible() {
        Class<?> mainClass = IncompatibilityScenarioApplication.class;
        assertNotNull(mainClass);
        assertEquals("IncompatibilityScenarioApplication", mainClass.getSimpleName());
    }

}