package com.nttdata.backend.controller;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.multipart.MultipartFile;

import com.nttdata.backend.beans.ApiError;
import com.nttdata.backend.beans.Assessment;
import com.nttdata.backend.beans.Environment;
import com.nttdata.backend.exceptions.ErrorFormatXMLException;
import com.nttdata.backend.exceptions.ErrorNullContentXMLException;
import com.nttdata.backend.repository.IncompatibilityScenarioRepository;

import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

public class IncompatibilityScenarioControllerTest {

    private IncompatibilityScenarioController controller;

    @Mock
    private IncompatibilityScenarioRepository assessmentRepository;

    @Mock
    private MultipartFile multipartFile;

    @BeforeEach
    public void setUp() {
        MockitoAnnotations.openMocks(this);
        controller = new IncompatibilityScenarioController(assessmentRepository);
    }

    // Tests para getAssessment
    @Test
    public void testGetAssessmentSuccess() throws Exception {
        Assessment assessment = new Assessment();
        assessment.setName("Test Assessment");
        
        Assessment assessmentOut = new Assessment();
        assessmentOut.setName("Test Assessment");
        assessmentOut.setGlobalResult("Pass");

        when(assessmentRepository.getAssessment(assessment)).thenReturn(assessmentOut);

        ResponseEntity<?> response = controller.getAssessment(assessment);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals(assessmentOut, response.getBody());
        verify(assessmentRepository, times(1)).getAssessment(assessment);
    }

    @Test
    public void testGetAssessmentWithErrorFormatXMLException() throws Exception {
        Assessment assessment = new Assessment();
        assessment.setViews(true);
        assessment.setDimensions(true);

        when(assessmentRepository.getAssessment(assessment))
            .thenThrow(new ErrorFormatXMLException("Invalid format"));

        ResponseEntity<?> response = controller.getAssessment(assessment);

        assertEquals(HttpStatus.NOT_ACCEPTABLE, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(response.getBody() instanceof ApiError);
        
        ApiError apiError = (ApiError) response.getBody();
        assertNotNull(apiError.getMessage());
        verify(assessmentRepository, times(1)).getAssessment(assessment);
    }

    @Test
    public void testGetAssessmentWithGeneralException() throws Exception {
        Assessment assessment = new Assessment();

        when(assessmentRepository.getAssessment(assessment))
            .thenThrow(new RuntimeException("Internal error"));

        ResponseEntity<?> response = controller.getAssessment(assessment);

        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(response.getBody() instanceof ApiError);
        
        ApiError apiError = (ApiError) response.getBody();
        assertNotNull(apiError.getMessage());
        verify(assessmentRepository, times(1)).getAssessment(assessment);
    }

    @Test
    public void testGetAssessmentWithNullAssessment() throws Exception {
        Assessment assessment = null;

        when(assessmentRepository.getAssessment(assessment))
            .thenThrow(new NullPointerException("Assessment is null"));

        ResponseEntity<?> response = controller.getAssessment(assessment);

        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(response.getBody() instanceof ApiError);
    }

    @Test
    public void testGetAssessmentReturnsCorrectContentType() throws Exception {
        Assessment assessment = new Assessment();
        assessment.setName("Test");

        when(assessmentRepository.getAssessment(assessment))
            .thenReturn(assessment);

        ResponseEntity<?> response = controller.getAssessment(assessment);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertInstanceOf(Assessment.class, response.getBody());
    }

    // Tests para updateAssessment
    @Test
    public void testUpdateAssessmentSuccess() throws Exception {
        Assessment assessment = new Assessment();
        assessment.setName("Original Assessment");

        Assessment assessmentOut = new Assessment();
        assessmentOut.setName("Original Assessment");
        assessmentOut.setGlobalResult("Updated Result");

        when(assessmentRepository.updateAssessment(assessment)).thenReturn(assessmentOut);

        ResponseEntity<?> response = controller.updateAssessment(assessment);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals(assessmentOut, response.getBody());
        verify(assessmentRepository, times(1)).updateAssessment(assessment);
    }

    @Test
    public void testUpdateAssessmentWithErrorFormatXMLException() throws Exception {
        Assessment assessment = new Assessment();

        when(assessmentRepository.updateAssessment(assessment))
            .thenThrow(new ErrorFormatXMLException("Format error"));

        ResponseEntity<?> response = controller.updateAssessment(assessment);

        assertEquals(HttpStatus.NOT_ACCEPTABLE, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(response.getBody() instanceof ApiError);
        
        ApiError apiError = (ApiError) response.getBody();
        assertNotNull(apiError.getMessage());
        verify(assessmentRepository, times(1)).updateAssessment(assessment);
    }

    @Test
    public void testUpdateAssessmentWithGeneralException() throws Exception {
        Assessment assessment = new Assessment();

        when(assessmentRepository.updateAssessment(assessment))
            .thenThrow(new RuntimeException("Processing error"));

        ResponseEntity<?> response = controller.updateAssessment(assessment);

        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(response.getBody() instanceof ApiError);
        
        ApiError apiError = (ApiError) response.getBody();
        assertNotNull(apiError.getMessage());
        verify(assessmentRepository, times(1)).updateAssessment(assessment);
    }

    @Test
    public void testUpdateAssessmentWithEmptyResultList() throws Exception {
        Assessment assessment = new Assessment();
        assessment.setResultList(new ArrayList<>());

        when(assessmentRepository.updateAssessment(assessment))
            .thenReturn(assessment);

        ResponseEntity<?> response = controller.updateAssessment(assessment);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        verify(assessmentRepository, times(1)).updateAssessment(assessment);
    }

    @Test
    public void testUpdateAssessmentReturnsCorrectContentType() throws Exception {
        Assessment assessment = new Assessment();

        when(assessmentRepository.updateAssessment(assessment))
            .thenReturn(assessment);

        ResponseEntity<?> response = controller.updateAssessment(assessment);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertInstanceOf(Assessment.class, response.getBody());
    }

    // Tests para getSBB
    @Test
    public void testGetSBBSuccess() throws Exception {
        List<Environment> sbbABBList = new ArrayList<>();
        Environment env = new Environment();
        env.setSBBName("SBB-001");
        sbbABBList.add(env);

        when(assessmentRepository.getSBB(multipartFile)).thenReturn(sbbABBList);

        ResponseEntity<?> response = controller.getSBB(multipartFile);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals(sbbABBList, response.getBody());
        verify(assessmentRepository, times(1)).getSBB(multipartFile);
    }

    @Test
    public void testGetSBBWithEmptyList() throws Exception {
        List<Environment> emptyList = new ArrayList<>();

        when(assessmentRepository.getSBB(multipartFile)).thenReturn(emptyList);

        ResponseEntity<?> response = controller.getSBB(multipartFile);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(((List<?>) response.getBody()).isEmpty());
        verify(assessmentRepository, times(1)).getSBB(multipartFile);
    }

    @Test
    public void testGetSBBWithMultipleEnvironments() throws Exception {
        List<Environment> sbbABBList = new ArrayList<>();
        sbbABBList.add(new Environment("SBB-001", "ID-001", "Spec-001", "SpecID-001"));
        sbbABBList.add(new Environment("SBB-002", "ID-002", "Spec-002", "SpecID-002"));
        sbbABBList.add(new Environment("SBB-003", "ID-003", "Spec-003", "SpecID-003"));

        when(assessmentRepository.getSBB(multipartFile)).thenReturn(sbbABBList);

        ResponseEntity<?> response = controller.getSBB(multipartFile);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals(3, ((List<?>) response.getBody()).size());
        verify(assessmentRepository, times(1)).getSBB(multipartFile);
    }

    @Test
    public void testGetSBBWithErrorNullContentXMLException() throws Exception {
        when(assessmentRepository.getSBB(multipartFile))
            .thenThrow(new ErrorNullContentXMLException("Empty content"));

        ResponseEntity<?> response = controller.getSBB(multipartFile);

        assertEquals(HttpStatus.NOT_ACCEPTABLE, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(response.getBody() instanceof ApiError);
        
        ApiError apiError = (ApiError) response.getBody();
        assertNotNull(apiError.getMessage());
        verify(assessmentRepository, times(1)).getSBB(multipartFile);
    }

    @Test
    public void testGetSBBWithGeneralException() throws Exception {
        when(assessmentRepository.getSBB(multipartFile))
            .thenThrow(new RuntimeException("File processing error"));

        ResponseEntity<?> response = controller.getSBB(multipartFile);

        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(response.getBody() instanceof ApiError);
        
        ApiError apiError = (ApiError) response.getBody();
        assertNotNull(apiError.getMessage());
        verify(assessmentRepository, times(1)).getSBB(multipartFile);
    }

    @Test
    public void testGetSBBWithNullFile() throws Exception {
        when(assessmentRepository.getSBB(null))
            .thenThrow(new IllegalArgumentException("File cannot be null"));

        ResponseEntity<?> response = controller.getSBB(null);

        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(response.getBody() instanceof ApiError);
    }

    @Test
    public void testGetSBBReturnsCorrectContentType() throws Exception {
        List<Environment> sbbABBList = new ArrayList<>();
        sbbABBList.add(new Environment());

        when(assessmentRepository.getSBB(multipartFile)).thenReturn(sbbABBList);

        ResponseEntity<?> response = controller.getSBB(multipartFile);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertInstanceOf(List.class, response.getBody());
    }

    // Tests de integración
    @Test
    public void testControllerConstructor() {
        assertNotNull(controller);
        IncompatibilityScenarioController newController = 
            new IncompatibilityScenarioController(assessmentRepository);
        assertNotNull(newController);
    }

    @Test
    public void testMultipleRequestsIndependence() throws Exception {
        Assessment assessment1 = new Assessment();
        assessment1.setName("Assessment 1");
        
        Assessment assessment2 = new Assessment();
        assessment2.setName("Assessment 2");

        when(assessmentRepository.getAssessment(assessment1)).thenReturn(assessment1);
        when(assessmentRepository.getAssessment(assessment2)).thenReturn(assessment2);

        ResponseEntity<?> response1 = controller.getAssessment(assessment1);
        ResponseEntity<?> response2 = controller.getAssessment(assessment2);

        assertEquals(HttpStatus.OK, response1.getStatusCode());
        assertEquals(HttpStatus.OK, response2.getStatusCode());
        assertNotEquals(response1.getBody(), response2.getBody());
        verify(assessmentRepository, times(1)).getAssessment(assessment1);
        verify(assessmentRepository, times(1)).getAssessment(assessment2);
    }

    @Test
    public void testApiErrorContainsCorrectStatus() throws Exception {
        Assessment assessment = new Assessment();

        when(assessmentRepository.getAssessment(assessment))
            .thenThrow(new ErrorFormatXMLException("Test error"));

        ResponseEntity<?> response = controller.getAssessment(assessment);

        assertEquals(HttpStatus.NOT_ACCEPTABLE, response.getStatusCode());
        ApiError apiError = (ApiError) response.getBody();
        assertNotNull(apiError);
        assertEquals(HttpStatus.NOT_ACCEPTABLE, apiError.getStatus());
    }

    @Test
    public void testExceptionMessagePropagation() throws Exception {
        String errorMessage = "Custom error message";
        Assessment assessment = new Assessment();

        when(assessmentRepository.getAssessment(assessment))
            .thenThrow(new ErrorFormatXMLException(errorMessage));

        ResponseEntity<?> response = controller.getAssessment(assessment);

        ApiError apiError = (ApiError) response.getBody();
        assertTrue(apiError.getMessage().contains(errorMessage));
    }
}