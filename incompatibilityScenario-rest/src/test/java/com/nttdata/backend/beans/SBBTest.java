package com.nttdata.backend.beans;

import static org.junit.jupiter.api.Assertions.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.DisplayName;

@DisplayName("Tests para la clase SBB")
class SBBTest {

    private SBB sbb;

    @BeforeEach
    void setUp() {
        sbb = new SBB();
    }

    @Test
    @DisplayName("Debe crear una instancia de SBB sin parámetros")
    void testConstructorSinParametros() {
        sbb = new SBB();
        assertNotNull(sbb);
        assertNull(sbb.getName());
        assertNull(sbb.getType());
        assertNull(sbb.getConcept());
    }

    @Test
    @DisplayName("Debe crear una instancia de SBB con parámetros")
    void testConstructorConParametros() {
        sbb = new SBB("SBB001", "Tipo1", "Concepto1", true, false);
        assertNotNull(sbb);
        assertEquals("SBB001", sbb.getName());
        assertEquals("Tipo1", sbb.getType());
        assertEquals("Concepto1", sbb.getConcept());
    }

    @Test
    @DisplayName("Debe obtener el nombre")
    void testGetName() {
        sbb.setName("TestName");
        assertEquals("TestName", sbb.getName());
    }

    @Test
    @DisplayName("Debe establecer el nombre")
    void testSetName() {
        String nombreEsperado = "SBB-001";
        sbb.setName(nombreEsperado);
        assertEquals(nombreEsperado, sbb.getName());
    }

    @Test
    @DisplayName("Debe obtener el tipo")
    void testGetType() {
        sbb.setType("TypeA");
        assertEquals("TypeA", sbb.getType());
    }

    @Test
    @DisplayName("Debe establecer el tipo")
    void testSetType() {
        String tipoEsperado = "Tipo-Test";
        sbb.setType(tipoEsperado);
        assertEquals(tipoEsperado, sbb.getType());
    }

    @Test
    @DisplayName("Debe obtener el concepto")
    void testGetConcept() {
        sbb.setConcept("ConceptoTest");
        assertEquals("ConceptoTest", sbb.getConcept());
    }

    @Test
    @DisplayName("Debe establecer el concepto")
    void testSetConcept() {
        String conceptoEsperado = "Concepto-Test";
        sbb.setConcept(conceptoEsperado);
        assertEquals(conceptoEsperado, sbb.getConcept());
    }

    @Test
    @DisplayName("Debe retornar toString con todos los valores")
    void testToStringConValores() {
        sbb = new SBB("SBB-001", "Type-A", "Concepto-A", true, false);
        String result = sbb.toString();
        
        assertNotNull(result);
        assertTrue(result.contains("SBB"));
        assertTrue(result.contains("SBB-001"));
        assertTrue(result.contains("Type-A"));
        assertTrue(result.contains("Concepto-A"));
    }

    @Test
    @DisplayName("Debe retornar toString cuando los valores son null")
    void testToStringConNull() {
        sbb = new SBB(null, null, null, null, null);
        String result = sbb.toString();
        
        assertNotNull(result);
        assertTrue(result.contains("SBB"));
        assertTrue(result.contains("null"));
    }

    @Test
    @DisplayName("Debe permitir modificar todos los atributos después de la creación")
    void testModificarTodosAtributos() {
        sbb = new SBB("Original", "Original", "Original", true, true);
        
        sbb.setName("Modificado");
        sbb.setType("TipoModificado");
        sbb.setConcept("ConceptoModificado");
        
        assertEquals("Modificado", sbb.getName());
        assertEquals("TipoModificado", sbb.getType());
        assertEquals("ConceptoModificado", sbb.getConcept());
    }

    @Test
    @DisplayName("Debe permitir establecer atributos en null")
    void testSetAtributosNull() {
        sbb = new SBB("Name", "Type", "Concept", false, true);
        
        sbb.setName(null);
        sbb.setType(null);
        sbb.setConcept(null);
        
        assertNull(sbb.getName());
        assertNull(sbb.getType());
        assertNull(sbb.getConcept());
    }

    @Test
    @DisplayName("Debe permitir valores vacíos en los atributos")
    void testValoresVacios() {
        sbb = new SBB("", "", "", true, false);
        
        assertEquals("", sbb.getName());
        assertEquals("", sbb.getType());
        assertEquals("", sbb.getConcept());
    }

    @Test
    @DisplayName("Debe mantener independencia entre instancias")
    void testIndependenciaEntreInstancias() {
        SBB sbb1 = new SBB("SBB1", "Type1", "Concept1", true, false);
        SBB sbb2 = new SBB("SBB2", "Type2", "Concept2", false, true);
        
        assertEquals("SBB1", sbb1.getName());
        assertEquals("SBB2", sbb2.getName());
        
        sbb1.setName("SBBModificado");
        
        assertEquals("SBBModificado", sbb1.getName());
        assertEquals("SBB2", sbb2.getName());
    }

}