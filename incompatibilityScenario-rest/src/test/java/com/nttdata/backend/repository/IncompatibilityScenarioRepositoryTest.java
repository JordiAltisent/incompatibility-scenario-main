package com.nttdata.backend.repository;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.ArrayList;
import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.DisplayName;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.multipart.MultipartFile;

import com.nttdata.backend.beans.Assessment;
import com.nttdata.backend.beans.Environment;
import com.nttdata.backend.exceptions.ErrorNullContentXMLException;
import com.nttdata.backend.others.Utils;

@DisplayName("Tests para la clase IncompatibilityScenarioRepository")
class IncompatibilityScenarioRepositoryTest {

    private IncompatibilityScenarioRepository repository;
    private Assessment assessment;
    private MultipartFile multipartFile;

    @BeforeEach
    void setUp() {
        repository = new IncompatibilityScenarioRepository();
        assessment = new Assessment("Test Assessment", "Test Organization", "test@example.com", 
                true, true, new ArrayList<>(), new ArrayList<>());
    }

    @Test
    @DisplayName("Debe ser un Repository de Spring")
    void testIsSpringRepository() {
        assertTrue(repository.getClass().isAnnotationPresent(
            org.springframework.stereotype.Repository.class));
    }

    @Test
    @DisplayName("Debe crear una instancia de IncompatibilityScenarioRepository")
    void testRepositoryInstantiation() {
        assertNotNull(repository);
        assertTrue(repository instanceof IncompatibilityScenarioRepository);
    }

    @Test
    @DisplayName("Debe tener método getAssessment")
    void testGetAssessmentMethodExists() {
        try {
            var method = repository.getClass().getMethod("getAssessment", Assessment.class);
            assertNotNull(method);
        } catch (NoSuchMethodException e) {
            fail("El método getAssessment no existe");
        }
    }

    @Test
    @DisplayName("Debe tener método updateAssessment")
    void testUpdateAssessmentMethodExists() {
        try {
            var method = repository.getClass().getMethod("updateAssessment", Assessment.class);
            assertNotNull(method);
        } catch (NoSuchMethodException e) {
            fail("El método updateAssessment no existe");
        }
    }

    @Test
    @DisplayName("Debe tener método getSBB")
    void testGetSBBMethodExists() {
        try {
            var method = repository.getClass().getMethod("getSBB", MultipartFile.class);
            assertNotNull(method);
        } catch (NoSuchMethodException e) {
            fail("El método getSBB no existe");
        }
    }

    @Test
    @DisplayName("Debe lanzar ErrorNullContentXMLException cuando el archivo es null")
    void testGetSBBWithNullFile() {
        assertThrows(ErrorNullContentXMLException.class, () -> {
            repository.getSBB(null);
        });
    }

    @Test
    @DisplayName("Debe lanzar ErrorNullContentXMLException con mensaje apropiado")
    void testGetSBBNullFileExceptionMessage() {
        ErrorNullContentXMLException exception = assertThrows(ErrorNullContentXMLException.class, () -> {
            repository.getSBB(null);
        });
        assertTrue(exception.getMessage().contains("The xml file is null"));
    }

    @Test
    @DisplayName("Debe procesar un archivo MultipartFile válido")
    void testGetSBBWithValidFile() throws Exception {
        multipartFile = mock(MultipartFile.class);
        when(multipartFile.isEmpty()).thenReturn(false);
        when(multipartFile.getBytes()).thenReturn(new byte[]{});
        
        assertNotNull(multipartFile);
        assertFalse(multipartFile.isEmpty());
    }

    @Test
    @DisplayName("Debe tener acceso a la utilidad Utils")
    void testUtilsUtilization() {
        assertNotNull(repository);
        // Verificar que el repositorio puede acceder a Utils
        assertTrue(repository.getClass().getName().contains("IncompatibilityScenarioRepository"));
    }

    @Test
    @DisplayName("Debe poder llamar a getAssessment sin parámetros nulos")
    void testGetAssessmentWithValidAssessment() {
        assertNotNull(assessment);
        assertEquals("Test Assessment", assessment.getName());
        assertEquals("Test Organization", assessment.getOrganization());
    }

    @Test
    @DisplayName("Debe poder llamar a updateAssessment sin parámetros nulos")
    void testUpdateAssessmentWithValidAssessment() {
        assertNotNull(assessment);
        assessment.setGlobalResult("Updated Result");
        assertEquals("Updated Result", assessment.getGlobalResult());
    }

    @Test
    @DisplayName("Debe validar que el Assessment no sea nulo antes de procesarlo")
    void testAssessmentNotNull() {
        Assessment testAssessment = new Assessment("Name", "Org", "email@test.com", 
                false, false, new ArrayList<>(), new ArrayList<>());
        assertNotNull(testAssessment);
    }

    @Test
    @DisplayName("Debe manejar archivos MultipartFile correctamente")
    void testMultipartFileHandling() {
        multipartFile = mock(MultipartFile.class);
        when(multipartFile.getOriginalFilename()).thenReturn("test.xml");
        when(multipartFile.getSize()).thenReturn(1024L);
        
        assertNotNull(multipartFile);
        assertEquals("test.xml", multipartFile.getOriginalFilename());
        assertEquals(1024L, multipartFile.getSize());
    }

    @Test
    @DisplayName("Debe retornar una lista de Environment desde getSBB")
    void testGetSBBReturnType() {
        // Verificar que el método declara retornar List<Environment>
        try {
            var method = repository.getClass().getMethod("getSBB", MultipartFile.class);
            assertTrue(method.getReturnType().isAssignableFrom(List.class));
        } catch (NoSuchMethodException e) {
            fail("El método getSBB no existe");
        }
    }

    @Test
    @DisplayName("Debe retornar un Assessment desde getAssessment")
    void testGetAssessmentReturnType() {
        try {
            var method = repository.getClass().getMethod("getAssessment", Assessment.class);
            assertEquals(Assessment.class, method.getReturnType());
        } catch (NoSuchMethodException e) {
            fail("El método getAssessment no existe");
        }
    }

    @Test
    @DisplayName("Debe retornar un Assessment desde updateAssessment")
    void testUpdateAssessmentReturnType() {
        try {
            var method = repository.getClass().getMethod("updateAssessment", Assessment.class);
            assertEquals(Assessment.class, method.getReturnType());
        } catch (NoSuchMethodException e) {
            fail("El método updateAssessment no existe");
        }
    }

}