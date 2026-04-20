package com.nttdata.backend.beans;

import static org.junit.jupiter.api.Assertions.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.DisplayName;
import java.util.ArrayList;
import java.util.List;

@DisplayName("Tests para la clase Compare")
class CompareTest {

    private Compare compare;
    private Assessment assessment1;
    private Assessment assessment2;
    private List<QuestionAnswers> answersList;
    private List<Result> resultList;

    @BeforeEach
    void setUp() {
        answersList = new ArrayList<>();
        resultList = new ArrayList<>();
        
        assessment1 = new Assessment("Assessment 1", "Organization 1", "test1@example.com", 
                true, true, answersList, resultList);
        assessment1.setGlobalResult("Result 1");

        assessment2 = new Assessment("Assessment 2", "Organization 2", "test2@example.com", 
                false, false, answersList, resultList);
        assessment2.setGlobalResult("Result 2");
    }

    @Test
    @DisplayName("Debe crear una instancia de Compare sin parámetros")
    void testConstructorSinParametros() {
        compare = new Compare();
        assertNotNull(compare);
        assertNull(compare.getAssessment1());
        assertNull(compare.getAssessment2());
    }

    @Test
    @DisplayName("Debe crear una instancia de Compare con parámetros")
    void testConstructorConParametros() {
        compare = new Compare(assessment1, assessment2);
        assertNotNull(compare);
        assertEquals(assessment1, compare.getAssessment1());
        assertEquals(assessment2, compare.getAssessment2());
    }

    @Test
    @DisplayName("Debe obtener el primer Assessment")
    void testGetAssessment1() {
        compare = new Compare(assessment1, assessment2);
        assertEquals(assessment1, compare.getAssessment1());
        assertEquals("Assessment 1", compare.getAssessment1().getName());
    }

    @Test
    @DisplayName("Debe establecer el primer Assessment")
    void testSetAssessment1() {
        compare = new Compare();
        compare.setAssessment1(assessment1);
        assertEquals(assessment1, compare.getAssessment1());
        assertEquals("Organization 1", compare.getAssessment1().getOrganization());
    }

    @Test
    @DisplayName("Debe obtener el segundo Assessment")
    void testGetAssessment2() {
        compare = new Compare(assessment1, assessment2);
        assertEquals(assessment2, compare.getAssessment2());
        assertEquals("Assessment 2", compare.getAssessment2().getName());
    }

    @Test
    @DisplayName("Debe establecer el segundo Assessment")
    void testSetAssessment2() {
        compare = new Compare();
        compare.setAssessment2(assessment2);
        assertEquals(assessment2, compare.getAssessment2());
        assertEquals("Organization 2", compare.getAssessment2().getOrganization());
    }

    @Test
    @DisplayName("Debe retornar toString con Assessment1 y Assessment2")
    void testToStringConValores() {
        compare = new Compare(assessment1, assessment2);
        String result = compare.toString();
        assertNotNull(result);
        assertTrue(result.contains("Compare"));
        assertTrue(result.contains("Assessment1"));
        assertTrue(result.contains("Assessment2"));
    }

    @Test
    @DisplayName("Debe retornar toString cuando los Assessment son null")
    void testToStringConNull() {
        compare = new Compare(null, null);
        String result = compare.toString();
        assertNotNull(result);
        assertTrue(result.contains("Compare"));
        assertTrue(result.contains("null"));
    }

    @Test
    @DisplayName("Debe permitir modificar ambos Assessment después de la creación")
    void testModificarAmbosAssessments() {
        compare = new Compare(assessment1, assessment2);
        
        Assessment nuevoAssessment1 = new Assessment("New 1", "Org New 1", "new1@test.com", 
                true, false, new ArrayList<>(), new ArrayList<>());
        Assessment nuevoAssessment2 = new Assessment("New 2", "Org New 2", "new2@test.com", 
                false, true, new ArrayList<>(), new ArrayList<>());
        
        compare.setAssessment1(nuevoAssessment1);
        compare.setAssessment2(nuevoAssessment2);
        
        assertEquals(nuevoAssessment1, compare.getAssessment1());
        assertEquals(nuevoAssessment2, compare.getAssessment2());
    }

    @Test
    @DisplayName("Debe permitir establecer Assessment en null")
    void testSetAssessmentNull() {
        compare = new Compare(assessment1, assessment2);
        compare.setAssessment1(null);
        compare.setAssessment2(null);
        
        assertNull(compare.getAssessment1());
        assertNull(compare.getAssessment2());
    }

    @Test
    @DisplayName("Debe validar que Compare mantiene referencias correctas a los Assessment")
    void testReferenciasAssessment() {
        compare = new Compare(assessment1, assessment2);
        
        assertTrue(compare.getAssessment1().getName().equals("Assessment 1"));
        assertTrue(compare.getAssessment2().getOrganization().equals("Organization 2"));
        assertEquals("Result 1", compare.getAssessment1().getGlobalResult());
    }

}