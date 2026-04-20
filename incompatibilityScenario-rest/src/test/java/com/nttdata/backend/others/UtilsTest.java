package com.nttdata.backend.others;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.web.multipart.MultipartFile;

import com.nttdata.backend.beans.Answer;
import com.nttdata.backend.beans.Assessment;
import com.nttdata.backend.beans.Environment;
import com.nttdata.backend.beans.QuestionAnswers;
import com.nttdata.backend.beans.Result;
import com.nttdata.backend.exceptions.ErrorFormatXMLException;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

public class UtilsTest {

    private Utils utils;

    @Mock
    private MultipartFile multipartFile;

    @BeforeEach
    public void setUp() {
        MockitoAnnotations.openMocks(this);
        utils = new Utils();
    }

    // ==================== Tests para mapValueToString ====================
    @Test
    public void testMapValueToStringAdHoc() throws Exception {
        Assessment assessment = createAssessmentWithValue("Test", 10);
        Assessment result = Utils.getAssessment(assessment);
        
        List<Result> resultList = result.getResultList();
        assertNotNull(resultList);
        assertTrue(resultList.stream().anyMatch(r -> "Ad-hoc".equals(r.getResultString())));
    }

    @Test
    public void testMapValueToStringAdHocBoundary() throws Exception {
        Assessment assessment = createAssessmentWithValue("Test", 19);
        Assessment result = Utils.getAssessment(assessment);
        assertTrue(result.getResultList().stream().anyMatch(r -> "Ad-hoc".equals(r.getResultString())));
    }

    @Test
    public void testMapValueToStringAdHocZero() throws Exception {
        Assessment assessment = createAssessmentWithValue("Test", 0);
        Assessment result = Utils.getAssessment(assessment);
        assertTrue(result.getResultList().stream().anyMatch(r -> "Ad-hoc".equals(r.getResultString())));
    }

    @Test
    public void testMapValueToStringOpportunistic() throws Exception {
        Assessment assessment = createAssessmentWithValue("Test", 30);
        Assessment result = Utils.getAssessment(assessment);
        assertTrue(result.getResultList().stream().anyMatch(r -> "Opportunistic".equals(r.getResultString())));
    }

    @Test
    public void testMapValueToStringOpportunisticBoundary() throws Exception {
        Assessment assessment = createAssessmentWithValue("Test", 20);
        Assessment result = Utils.getAssessment(assessment);
        assertTrue(result.getResultList().stream().anyMatch(r -> "Opportunistic".equals(r.getResultString())));
    }

    @Test
    public void testMapValueToStringEssential() throws Exception {
        Assessment assessment = createAssessmentWithValue("Test", 50);
        Assessment result = Utils.getAssessment(assessment);
        assertTrue(result.getResultList().stream().anyMatch(r -> "Essential".equals(r.getResultString())));
    }

    @Test
    public void testMapValueToStringEssentialBoundary() throws Exception {
        Assessment assessment = createAssessmentWithValue("Test", 40);
        Assessment result = Utils.getAssessment(assessment);
        assertTrue(result.getResultList().stream().anyMatch(r -> "Essential".equals(r.getResultString())));
    }

    @Test
    public void testMapValueToStringSustainable() throws Exception {
        Assessment assessment = createAssessmentWithValue("Test", 70);
        Assessment result = Utils.getAssessment(assessment);
        assertTrue(result.getResultList().stream().anyMatch(r -> "Sustainable".equals(r.getResultString())));
    }

    @Test
    public void testMapValueToStringSustainableBoundary() throws Exception {
        Assessment assessment = createAssessmentWithValue("Test", 60);
        Assessment result = Utils.getAssessment(assessment);
        assertTrue(result.getResultList().stream().anyMatch(r -> "Sustainable".equals(r.getResultString())));
    }

    @Test
    public void testMapValueToStringSeamless() throws Exception {
        Assessment assessment = createAssessmentWithValue("Test", 90);
        Assessment result = Utils.getAssessment(assessment);
        assertTrue(result.getResultList().stream().anyMatch(r -> "Seamless".equals(r.getResultString())));
    }

    @Test
    public void testMapValueToStringSeamlessBoundary() throws Exception {
        Assessment assessment = createAssessmentWithValue("Test", 80);
        Assessment result = Utils.getAssessment(assessment);
        assertTrue(result.getResultList().stream().anyMatch(r -> "Seamless".equals(r.getResultString())));
    }

    // ==================== Tests para mapGlobalResult ====================
    @Test
    public void testMapGlobalResultNotIncompatible() throws Exception {
        Assessment assessment = createAssessmentWithValue("Test", 80);
        Assessment result = Utils.getAssessment(assessment);
        assertEquals("Not Incompatible", result.getGlobalResult());
    }

    @Test
    public void testMapGlobalResultNotIncompatibleHighValue() throws Exception {
        Assessment assessment = createAssessmentWithValue("Test", 100);
        Assessment result = Utils.getAssessment(assessment);
        assertEquals("Not Incompatible", result.getGlobalResult());
    }

    @Test
    public void testMapGlobalResultIncompatible() throws Exception {
        Assessment assessment = createAssessmentWithValue("Test", 50);
        Assessment result = Utils.getAssessment(assessment);
        assertEquals("Incompatible", result.getGlobalResult());
    }

    @Test
    public void testMapGlobalResultIncompatibleBoundary() throws Exception {
        Assessment assessment = createAssessmentWithValue("Test", 79);
        Assessment result = Utils.getAssessment(assessment);
        assertEquals("Incompatible", result.getGlobalResult());
    }

    // ==================== Tests para getAssessment ====================
    @Test
    public void testGetAssessmentWithBothViewsAndDimensions() {
        Assessment assessment = new Assessment();
        assessment.setViews(true);
        assessment.setDimensions(true);
        assessment.setAnswerList(new ArrayList<>());

        assertThrows(ErrorFormatXMLException.class, () -> Utils.getAssessment(assessment));
    }

    @Test
    public void testGetAssessmentWithViews() throws Exception {
        Assessment assessment = createAssessmentWithValue("Test", 75);
        assessment.setViews(true);
        assessment.setDimensions(false);

        Assessment result = Utils.getAssessment(assessment);

        assertNotNull(result);
        assertNotNull(result.getResultList());
        assertFalse(result.getResultList().isEmpty());
    }

    @Test
    public void testGetAssessmentWithDimensions() throws Exception {
        Assessment assessment = createAssessmentWithValue("Test", 75);
        assessment.setViews(false);
        assessment.setDimensions(true);

        Assessment result = Utils.getAssessment(assessment);

        assertNotNull(result);
        assertNotNull(result.getResultList());
    }

    @Test
    public void testGetAssessmentWithEmptyAnswers() throws Exception {
        Assessment assessment = new Assessment();
        assessment.setViews(true);
        assessment.setDimensions(false);
        assessment.setAnswerList(new ArrayList<>());

        Assessment result = Utils.getAssessment(assessment);

        assertEquals("Not applicable", result.getGlobalResult());
        assertNotNull(result.getResultList());
    }

    @Test
    public void testGetAssessmentWithNotApplicableAnswer() throws Exception {
        Assessment assessment = new Assessment();
        assessment.setViews(true);
        assessment.setDimensions(false);

        List<QuestionAnswers> answers = new ArrayList<>();
        QuestionAnswers qa = createQuestionAnswersWithText("Not applicable", "Category1", 0);
        answers.add(qa);
        assessment.setAnswerList(answers);

        Assessment result = Utils.getAssessment(assessment);

        assertNotNull(result);
        assertTrue(result.getResultList().stream()
            .anyMatch(r -> "Not applicable".equals(r.getResultString())));
    }

    @Test
    public void testGetAssessmentWithMultipleAnswers() throws Exception {
        Assessment assessment = new Assessment();
        assessment.setViews(true);
        assessment.setDimensions(false);

        List<QuestionAnswers> answers = new ArrayList<>();
        answers.add(createQuestionAnswersWithText("Yes", "Category1", 90));
        answers.add(createQuestionAnswersWithText("Yes", "Category1", 85));
        answers.add(createQuestionAnswersWithText("Yes", "Category2", 75));

        assessment.setAnswerList(answers);

        Assessment result = Utils.getAssessment(assessment);

        assertNotNull(result);
        assertEquals(2, result.getResultList().size());
        assertNotEquals("Not applicable", result.getGlobalResult());
    }

    @Test
    public void testGetAssessmentCalculatesCorrectAverage() throws Exception {
        Assessment assessment = new Assessment();
        assessment.setViews(true);
        assessment.setDimensions(false);

        List<QuestionAnswers> answers = new ArrayList<>();
        answers.add(createQuestionAnswersWithText("Yes", "Category1", 80));
        answers.add(createQuestionAnswersWithText("Yes", "Category1", 100));

        assessment.setAnswerList(answers);

        Assessment result = Utils.getAssessment(assessment);

        Result categoryResult = result.getResultList().get(0);
        assertEquals(90, categoryResult.getResultValue());
    }

    @Test
    public void testGetAssessmentWithDecimalValues() throws Exception {
        Assessment assessment = new Assessment();
        assessment.setViews(true);
        assessment.setDimensions(false);

        List<QuestionAnswers> answers = new ArrayList<>();
        answers.add(createQuestionAnswersWithText("Yes", "Category1", 85.5));
        answers.add(createQuestionAnswersWithText("Yes", "Category1", 84.5));

        assessment.setAnswerList(answers);

        Assessment result = Utils.getAssessment(assessment);

        assertNotNull(result);
        assertFalse(result.getResultList().isEmpty());
        assertEquals(85, result.getResultList().get(0).getResultValue());
    }

    @Test
    public void testGetAssessmentMultipleCategories() throws Exception {
        Assessment assessment = new Assessment();
        assessment.setViews(true);
        assessment.setDimensions(false);

        List<QuestionAnswers> answers = new ArrayList<>();
        answers.add(createQuestionAnswersWithText("Yes", "Security", 90));
        answers.add(createQuestionAnswersWithText("Yes", "Performance", 70));
        answers.add(createQuestionAnswersWithText("Yes", "Reliability", 80));

        assessment.setAnswerList(answers);

        Assessment result = Utils.getAssessment(assessment);

        assertEquals(3, result.getResultList().size());
    }

    @Test
    public void testGetAssessmentRoundingDown() throws Exception {
        Assessment assessment = new Assessment();
        assessment.setViews(true);
        assessment.setDimensions(false);

        List<QuestionAnswers> answers = new ArrayList<>();
        answers.add(createQuestionAnswersWithText("Yes", "Category1", 85.4));
        answers.add(createQuestionAnswersWithText("Yes", "Category1", 85.4));

        assessment.setAnswerList(answers);

        Assessment result = Utils.getAssessment(assessment);

        assertEquals(85, result.getResultList().get(0).getResultValue());
    }

    @Test
    public void testGetAssessmentRoundingUp() throws Exception {
        Assessment assessment = new Assessment();
        assessment.setViews(true);
        assessment.setDimensions(false);

        List<QuestionAnswers> answers = new ArrayList<>();
        answers.add(createQuestionAnswersWithText("Yes", "Category1", 85.5));
        answers.add(createQuestionAnswersWithText("Yes", "Category1", 85.5));

        assessment.setAnswerList(answers);

        Assessment result = Utils.getAssessment(assessment);

        assertEquals(86, result.getResultList().get(0).getResultValue());
    }

    @Test
    public void testGetAssessmentMixedApplicableAndNotApplicable() throws Exception {
        Assessment assessment = new Assessment();
        assessment.setViews(true);
        assessment.setDimensions(false);

        List<QuestionAnswers> answers = new ArrayList<>();
        answers.add(createQuestionAnswersWithText("Yes", "Category1", 80));
        answers.add(createQuestionAnswersWithText("Not applicable", "Category1", 0));
        answers.add(createQuestionAnswersWithText("Yes", "Category1", 100));

        assessment.setAnswerList(answers);

        Assessment result = Utils.getAssessment(assessment);

        Result categoryResult = result.getResultList().get(0);
        assertEquals(90, categoryResult.getResultValue());
    }

    @Test
    public void testGetAssessmentAllNotApplicable() throws Exception {
        Assessment assessment = new Assessment();
        assessment.setViews(true);
        assessment.setDimensions(false);

        List<QuestionAnswers> answers = new ArrayList<>();
        answers.add(createQuestionAnswersWithText("Not applicable", "Category1", 0));
        answers.add(createQuestionAnswersWithText("Not applicable", "Category2", 0));

        assessment.setAnswerList(answers);

        Assessment result = Utils.getAssessment(assessment);

        assertTrue(result.getResultList().stream()
            .allMatch(r -> "Not applicable".equals(r.getResultString())));
        assertEquals("Not applicable", result.getGlobalResult());
    }

    @Test
    public void testGetAssessmentGlobalResultAbove80() throws Exception {
        Assessment assessment = new Assessment();
        assessment.setViews(true);
        assessment.setDimensions(false);

        List<QuestionAnswers> answers = new ArrayList<>();
        answers.add(createQuestionAnswersWithText("Yes", "Cat1", 85));
        answers.add(createQuestionAnswersWithText("Yes", "Cat2", 90));

        assessment.setAnswerList(answers);

        Assessment result = Utils.getAssessment(assessment);

        assertEquals("Not Incompatible", result.getGlobalResult());
    }

    @Test
    public void testGetAssessmentGlobalResultBelow80() throws Exception {
        Assessment assessment = new Assessment();
        assessment.setViews(true);
        assessment.setDimensions(false);

        List<QuestionAnswers> answers = new ArrayList<>();
        answers.add(createQuestionAnswersWithText("Yes", "Cat1", 70));
        answers.add(createQuestionAnswersWithText("Yes", "Cat2", 75));

        assessment.setAnswerList(answers);

        Assessment result = Utils.getAssessment(assessment);

        assertEquals("Incompatible", result.getGlobalResult());
    }

    @Test
    public void testGetAssessmentSingleAnswer() throws Exception {
        Assessment assessment = new Assessment();
        assessment.setViews(true);
        assessment.setDimensions(false);

        List<QuestionAnswers> answers = new ArrayList<>();
        answers.add(createQuestionAnswersWithText("Yes", "Category1", 75));

        assessment.setAnswerList(answers);

        Assessment result = Utils.getAssessment(assessment);

        assertEquals(1, result.getResultList().size());
        assertEquals(75, result.getResultList().get(0).getResultValue());
    }

    @Test
    public void testGetAssessmentInteroperabilityResultField() throws Exception {
        Assessment assessment = createAssessmentWithValue("Test", 85);
        Assessment result = Utils.getAssessment(assessment);

        Result categoryResult = result.getResultList().get(0);
        assertEquals("Not Incompatible", categoryResult.getInteroperabilityResult());
    }

    @Test
    public void testGetAssessmentInteroperabilityResultIncompatible() throws Exception {
        Assessment assessment = createAssessmentWithValue("Test", 70);
        Assessment result = Utils.getAssessment(assessment);

        Result categoryResult = result.getResultList().get(0);
        assertEquals("Incompatible", categoryResult.getInteroperabilityResult());
    }

    // ==================== Tests para updateAssessment ====================
    @Test
    public void testUpdateAssessmentWithResults() throws Exception {
        Assessment assessment = new Assessment();
        List<Result> resultList = new ArrayList<>();
        resultList.add(new Result("Category1", "Sustainable", 70, "Incompatible"));
        resultList.add(new Result("Category2", "Seamless", 90, "Not Incompatible"));
        assessment.setResultList(resultList);

        Assessment result = Utils.updateAssessment(assessment);
        assertNotNull(result.getGlobalResult());
        assertTrue("Not Incompatible".equals(result.getGlobalResult()) || 
                   "Incompatible".equals(result.getGlobalResult()));
    }

    @Test
    public void testUpdateAssessmentWithEmptyResultList() throws Exception {
        Assessment assessment = new Assessment();
        assessment.setResultList(new ArrayList<>());

        Assessment result = Utils.updateAssessment(assessment);
        assertNotNull(result);
    }

    @Test
    public void testUpdateAssessmentWithNullResults() throws Exception {
        Assessment assessment = new Assessment();
        List<Result> resultList = new ArrayList<>();
        resultList.add(null);
        resultList.add(new Result("Category", "Result", 85, "Not Incompatible"));
        resultList.add(null);
        assessment.setResultList(resultList);

        Assessment result = Utils.updateAssessment(assessment);
        assertNotNull(result.getGlobalResult());
        assertEquals("Not Incompatible", result.getGlobalResult());
    }

    @Test
    public void testUpdateAssessmentHighAverage() throws Exception {
        Assessment assessment = new Assessment();
        List<Result> resultList = new ArrayList<>();
        resultList.add(new Result("Cat1", "Result1", 85, "Not Incompatible"));
        resultList.add(new Result("Cat2", "Result2", 90, "Not Incompatible"));
        resultList.add(new Result("Cat3", "Result3", 95, "Not Incompatible"));
        assessment.setResultList(resultList);

        Assessment result = Utils.updateAssessment(assessment);
        assertEquals("Not Incompatible", result.getGlobalResult());
    }

    @Test
    public void testUpdateAssessmentLowAverage() throws Exception {
        Assessment assessment = new Assessment();
        List<Result> resultList = new ArrayList<>();
        resultList.add(new Result("Cat1", "Result1", 30, "Incompatible"));
        resultList.add(new Result("Cat2", "Result2", 40, "Incompatible"));
        assessment.setResultList(resultList);

        Assessment result = Utils.updateAssessment(assessment);
        assertEquals("Incompatible", result.getGlobalResult());
    }

    @Test
    public void testUpdateAssessmentBoundaryValue() throws Exception {
        Assessment assessment = new Assessment();
        List<Result> resultList = new ArrayList<>();
        resultList.add(new Result("Cat1", "Result1", 80, "Not Incompatible"));
        assessment.setResultList(resultList);

        Assessment result = Utils.updateAssessment(assessment);
        assertEquals("Not Incompatible", result.getGlobalResult());
    }

    @Test
    public void testUpdateAssessmentJustBelowBoundary() throws Exception {
        Assessment assessment = new Assessment();
        List<Result> resultList = new ArrayList<>();
        resultList.add(new Result("Cat1", "Result1", 79, "Incompatible"));
        assessment.setResultList(resultList);

        Assessment result = Utils.updateAssessment(assessment);
        assertEquals("Incompatible", result.getGlobalResult());
    }

    @Test
    public void testUpdateAssessmentMixedValues() throws Exception {
        Assessment assessment = new Assessment();
        List<Result> resultList = new ArrayList<>();
        resultList.add(new Result("Cat1", "Result1", 60, "Incompatible"));
        resultList.add(new Result("Cat2", "Result2", 100, "Not Incompatible"));
        assessment.setResultList(resultList);

        Assessment result = Utils.updateAssessment(assessment);
        assertEquals("Not Incompatible", result.getGlobalResult());
    }

    @Test
    public void testUpdateAssessmentSingleResult() throws Exception {
        Assessment assessment = new Assessment();
        List<Result> resultList = new ArrayList<>();
        resultList.add(new Result("Cat1", "Result1", 75, "Incompatible"));
        assessment.setResultList(resultList);

        Assessment result = Utils.updateAssessment(assessment);
        assertEquals("Incompatible", result.getGlobalResult());
    }

    @Test
    public void testUpdateAssessmentOnlyNullResults() throws Exception {
        Assessment assessment = new Assessment();
        List<Result> resultList = new ArrayList<>();
        resultList.add(null);
        resultList.add(null);
        assessment.setResultList(resultList);

        Assessment result = Utils.updateAssessment(assessment);
        assertNotNull(result);
    }

    // ==================== Tests para getSBB (XML Parsing) ====================
    @Test
    public void testGetSBBWithSimpleXML() throws Exception {
        String xmlContent = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>" +
            "<root>" +
            "<propertyDefinition identifier=\"prop1\">" +
            "<eira:concept>eira:SolutionBuildingBlock</eira:concept>" +
            "</propertyDefinition>" +
            "<propertyDefinition identifier=\"prop2\">" +
            "<dct:type>eira:InteroperabilitySpecificationContract</dct:type>" +
            "</propertyDefinition>" +
            "<element identifier=\"elem1\">" +
            "<n>ElementName1</n>" +
            "<properties>" +
            "<property defRef=\"prop1\">" +
            "<value>eira:SolutionBuildingBlock</value>" +
            "</property>" +
            "</properties>" +
            "</element>" +
            "</root>";

        when(multipartFile.getBytes()).thenReturn(xmlContent.getBytes(StandardCharsets.UTF_8));

        List<Environment> environments = utils.getSBB(multipartFile);
        assertNotNull(environments);
    }

    @Test
    public void testGetSBBWithNoNameElements() throws Exception {
        String xmlContent = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>" +
            "<root>" +
            "<propertyDefinition identifier=\"prop1\">" +
            "<eira:concept>eira:SolutionBuildingBlock</eira:concept>" +
            "</propertyDefinition>" +
            "<element identifier=\"elem1\">" +
            "<properties>" +
            "<property defRef=\"prop1\">" +
            "<value>eira:SolutionBuildingBlock</value>" +
            "</property>" +
            "</properties>" +
            "</element>" +
            "</root>";

        when(multipartFile.getBytes()).thenReturn(xmlContent.getBytes(StandardCharsets.UTF_8));

        List<Environment> environments = utils.getSBB(multipartFile);
        assertNotNull(environments);
    }

    @Test
    public void testGetSBBWithElementNoProperties() throws Exception {
        String xmlContent = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>" +
            "<root>" +
            "<propertyDefinition identifier=\"prop1\">" +
            "<eira:concept>eira:SolutionBuildingBlock</eira:concept>" +
            "</propertyDefinition>" +
            "<element identifier=\"elem1\">" +
            "<n>Element1</n>" +
            "</element>" +
            "</root>";

        when(multipartFile.getBytes()).thenReturn(xmlContent.getBytes(StandardCharsets.UTF_8));

        List<Environment> environments = utils.getSBB(multipartFile);
        assertNotNull(environments);
        assertEquals(0, environments.size());
    }

    @Test
    public void testGetSBBWithMultiplePropertyValues() throws Exception {
        String xmlContent = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>" +
            "<root>" +
            "<propertyDefinition identifier=\"prop1\">" +
            "<eira:concept>eira:SolutionBuildingBlock</eira:concept>" +
            "</propertyDefinition>" +
            "<element identifier=\"elem1\">" +
            "<n>Element1</n>" +
            "<properties>" +
            "<property defRef=\"prop1\">" +
            "<value>eira:SolutionBuildingBlock</value>" +
            "<value>other</value>" +
            "</property>" +
            "</properties>" +
            "</element>" +
            "</root>";

        when(multipartFile.getBytes()).thenReturn(xmlContent.getBytes(StandardCharsets.UTF_8));

        List<Environment> environments = utils.getSBB(multipartFile);
        assertNotNull(environments);
    }

    // @Test
    // public void testGetSBBPreservesEnvironmentData() throws Exception {
    //     String xmlContent = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>" +
    //         "<root>" +
    //         "<propertyDefinition identifier=\"prop1\">" +
    //         "<eira:concept>eira:SolutionBuildingBlock</eira:concept>" +
    //         "</propertyDefinition>" +
    //         "<element identifier=\"sbb123\">" +
    //         "<n>MySpecialSBB</n>" +
    //         "<properties>" +
    //         "<property defRef=\"prop1\">" +
    //         "<value>eira:SolutionBuildingBlock</value>" +
    //         "</property>" +
    //         "</properties>" +
    //         "</element>" +
    //         "</root>";

    //     when(multipartFile.getBytes()).thenReturn(xmlContent.getBytes(StandardCharsets.UTF_8));

    //     List<Environment> environments = utils.getSBB(multipartFile);
    //     assertNotNull(environments);
    //     assertTrue(environments.size() > 0);
    //     assertEquals("sbb123", environments.get(0).getSBBId());
    //     assertEquals("MySpecialSBB", environments.get(0).getSBBName());
    // }

    @Test
    public void testGetSBBWithCaseInsensitiveRelationships() throws Exception {
        String xmlContent = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>" +
            "<root>" +
            "<propertyDefinition identifier=\"prop1\">" +
            "<eira:concept>eira:SolutionBuildingBlock</eira:concept>" +
            "</propertyDefinition>" +
            "<propertyDefinition identifier=\"prop2\">" +
            "<dct:type>eira:InteroperabilitySpecificationContract</dct:type>" +
            "</propertyDefinition>" +
            "<element identifier=\"SBB1\">" +
            "<n>SBB1</n>" +
            "<properties>" +
            "<property defRef=\"prop1\">" +
            "<value>eira:SolutionBuildingBlock</value>" +
            "</property>" +
            "</properties>" +
            "</element>" +
            "<element identifier=\"SPEC1\">" +
            "<n>Spec1</n>" +
            "<properties>" +
            "<property defRef=\"prop2\">" +
            "<value>eira:InteroperabilitySpecificationContract</value>" +
            "</property>" +
            "</properties>" +
            "</element>" +
            "<relationships>" +
            "<relationship source=\"sbb1\" target=\"spec1\"/>" +
            "</relationships>" +
            "</root>";

        when(multipartFile.getBytes()).thenReturn(xmlContent.getBytes(StandardCharsets.UTF_8));

        List<Environment> environments = utils.getSBB(multipartFile);
        assertNotNull(environments);
    }

    // ==================== Helper Methods ====================
    private Assessment createAssessmentWithValue(String category, double value) throws Exception {
        Assessment assessment = new Assessment();
        assessment.setViews(true);
        assessment.setDimensions(false);

        List<QuestionAnswers> answers = new ArrayList<>();
        QuestionAnswers qa = createQuestionAnswersWithText("Yes", category, value);
        answers.add(qa);
        assessment.setAnswerList(answers);

        return assessment;
    }

    private QuestionAnswers createQuestionAnswersWithText(String text, String category, double value) {
        QuestionAnswers qa = new QuestionAnswers();
        qa.setInteroperabilityName(category);

        Answer answer = new Answer();
        answer.setText(text);
        answer.setValue(value);
        qa.setSelectedAnswer(answer);

        return qa;
    }

    // @Test
    // public void testGetSBBWithMultipleElements() throws Exception {
    //     String xmlContent = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>" +
    //         "<root>" +
    //         "<propertyDefinition identifier=\"prop1\">" +
    //         "<eira:concept>eira:SolutionBuildingBlock</eira:concept>" +
    //         "</propertyDefinition>" +
    //         "<propertyDefinition identifier=\"prop2\">" +
    //         "<dct:type>eira:InteroperabilitySpecificationContract</dct:type>" +
    //         "</propertyDefinition>" +
    //         "<element identifier=\"elem1\">" +
    //         "<n>SBB1</n>" +
    //         "<properties>" +
    //         "<property defRef=\"prop1\">" +
    //         "<value>eira:SolutionBuildingBlock</value>" +
    //         "</property>" +
    //         "</properties>" +
    //         "</element>" +
    //         "<element identifier=\"elem2\">" +
    //         "<n>Spec1</n>" +
    //         "<properties>" +
    //         "<property defRef=\"prop2\">" +
    //         "<value>eira:InteroperabilitySpecificationContract</value>" +
    //         "</property>" +
    //         "</properties>" +
    //         "</element>" +
    //         "</root>";

    //     when(multipartFile.getBytes()).thenReturn(xmlContent.getBytes(StandardCharsets.UTF_8));

    //     List<Environment> environments = utils.getSBB(multipartFile);
    //     assertNotNull(environments);
    //     assertEquals(2, environments.size());
    // }

    @Test
    public void testGetSBBWithRelationships() throws Exception {
        String xmlContent = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>" +
            "<root>" +
            "<propertyDefinition identifier=\"prop1\">" +
            "<eira:concept>eira:SolutionBuildingBlock</eira:concept>" +
            "</propertyDefinition>" +
            "<propertyDefinition identifier=\"prop2\">" +
            "<dct:type>eira:InteroperabilitySpecificationContract</dct:type>" +
            "</propertyDefinition>" +
            "<element identifier=\"sbb1\">" +
            "<n>SBB1</n>" +
            "<properties>" +
            "<property defRef=\"prop1\">" +
            "<value>eira:SolutionBuildingBlock</value>" +
            "</property>" +
            "</properties>" +
            "</element>" +
            "<element identifier=\"spec1\">" +
            "<n>Spec1</n>" +
            "<properties>" +
            "<property defRef=\"prop2\">" +
            "<value>eira:InteroperabilitySpecificationContract</value>" +
            "</property>" +
            "</properties>" +
            "</element>" +
            "<relationships>" +
            "<relationship source=\"sbb1\" target=\"spec1\"/>" +
            "</relationships>" +
            "</root>";

        when(multipartFile.getBytes()).thenReturn(xmlContent.getBytes(StandardCharsets.UTF_8));

        List<Environment> environments = utils.getSBB(multipartFile);
        assertNotNull(environments);
    }

    // @Test
    // public void testGetSBBWithOnlySBB() throws Exception {
    //     String xmlContent = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>" +
    //         "<root>" +
    //         "<propertyDefinition identifier=\"prop1\">" +
    //         "<eira:concept>eira:SolutionBuildingBlock</eira:concept>" +
    //         "</propertyDefinition>" +
    //         "<element identifier=\"elem1\">" +
    //         "<n>SBB1</n>" +
    //         "<properties>" +
    //         "<property defRef=\"prop1\">" +
    //         "<value>eira:SolutionBuildingBlock</value>" +
    //         "</property>" +
    //         "</properties>" +
    //         "</element>" +
    //         "</root>";

    //     when(multipartFile.getBytes()).thenReturn(xmlContent.getBytes(StandardCharsets.UTF_8));

    //     List<Environment> environments = utils.getSBB(multipartFile);
    //     assertNotNull(environments);
    //     assertTrue(environments.size() > 0);
    // }

    @Test
    public void testGetSBBWithOnlySpecification() throws Exception {
        String xmlContent = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>" +
            "<root>" +
            "<propertyDefinition identifier=\"prop2\">" +
            "<dct:type>eira:InteroperabilitySpecificationContract</dct:type>" +
            "</propertyDefinition>" +
            "<element identifier=\"elem1\">" +
            "<n>Spec1</n>" +
            "<properties>" +
            "<property defRef=\"prop2\">" +
            "<value>eira:InteroperabilitySpecificationContract</value>" +
            "</property>" +
            "</properties>" +
            "</element>" +
            "</root>";

        when(multipartFile.getBytes()).thenReturn(xmlContent.getBytes(StandardCharsets.UTF_8));

        List<Environment> environments = utils.getSBB(multipartFile);
        assertNotNull(environments);
    }

    @Test
    public void testGetSBBWithEmptyElements() throws Exception {
        String xmlContent = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>" +
            "<root>" +
            "<propertyDefinition identifier=\"prop1\">" +
            "<eira:concept>eira:SolutionBuildingBlock</eira:concept>" +
            "</propertyDefinition>" +
            "</root>";

        when(multipartFile.getBytes()).thenReturn(xmlContent.getBytes(StandardCharsets.UTF_8));

        List<Environment> environments = utils.getSBB(multipartFile);
        assertNotNull(environments);
        assertEquals(0, environments.size());
    }

    @Test
    public void testGetSBBWithInvalidXML() throws Exception {
        String xmlContent = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>" +
            "<root>" +
            "<unclosed>";

        when(multipartFile.getBytes()).thenReturn(xmlContent.getBytes(StandardCharsets.UTF_8));

        assertThrows(Exception.class, () -> utils.getSBB(multipartFile));
    }

    @Test
    public void testGetSBBWithMissingPropertyDefinitions() throws Exception {
        String xmlContent = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>" +
            "<root>" +
            "<element identifier=\"elem1\">" +
            "<n>Element1</n>" +
            "<properties>" +
            "<property defRef=\"prop1\">" +
            "<value>eira:SolutionBuildingBlock</value>" +
            "</property>" +
            "</properties>" +
            "</element>" +
            "</root>";

        when(multipartFile.getBytes()).thenReturn(xmlContent.getBytes(StandardCharsets.UTF_8));

        List<Environment> environments = utils.getSBB(multipartFile);
        assertNotNull(environments);
        assertEquals(0, environments.size());
    }

    @Test
    public void testGetSBBWithComplexRelationships() throws Exception {
        String xmlContent = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>" +
            "<root>" +
            "<propertyDefinition identifier=\"prop1\">" +
            "<eira:concept>eira:SolutionBuildingBlock</eira:concept>" +
            "</propertyDefinition>" +
            "<propertyDefinition identifier=\"prop2\">" +
            "<dct:type>eira:InteroperabilitySpecificationContract</dct:type>" +
            "</propertyDefinition>" +
            "<element identifier=\"sbb1\">" +
            "<n>SBB1</n>" +
            "<properties>" +
            "<property defRef=\"prop1\">" +
            "<value>eira:SolutionBuildingBlock</value>" +
            "</property>" +
            "</properties>" +
            "</element>" +
            "<element identifier=\"spec1\">" +
            "<n>Spec1</n>" +
            "<properties>" +
            "<property defRef=\"prop2\">" +
            "<value>eira:InteroperabilitySpecificationContract</value>" +
            "</property>" +
            "</properties>" +
            "</element>" +
            "<element identifier=\"spec2\">" +
            "<n>Spec2</n>" +
            "<properties>" +
            "<property defRef=\"prop2\">" +
            "<value>eira:InteroperabilitySpecificationContract</value>" +
            "</property>" +
            "</properties>" +
            "</element>" +
            "<relationships>" +
            "<relationship source=\"sbb1\" target=\"spec1\"/>" +
            "<relationship source=\"spec2\" target=\"sbb1\"/>" +
            "</relationships>" +
            "</root>";

        when(multipartFile.getBytes()).thenReturn(xmlContent.getBytes(StandardCharsets.UTF_8));

        List<Environment> environments = utils.getSBB(multipartFile);
        assertNotNull(environments);
    }
}