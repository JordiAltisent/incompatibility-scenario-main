package com.nttdata.backend.beans;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

public class AssessmentTest {

    private Assessment assessment;
    private List<QuestionAnswers> questionAnswersList;
    private List<Result> resultList;

    @BeforeEach
    public void setUp() {
        assessment = new Assessment();
        questionAnswersList = new ArrayList<>();
        resultList = new ArrayList<>();
    }

    // Tests para Constructor sin parámetros
    @Test
    public void testDefaultConstructor() {
        assertNotNull(assessment);
        assertNull(assessment.getName());
        assertNull(assessment.getOrganization());
        assertNull(assessment.getEmail());
        assertFalse(assessment.isViews());
        assertFalse(assessment.isDimensions());
        assertNotNull(assessment.getAnswerList());
        assertNotNull(assessment.getResultList());
        assertTrue(assessment.getAnswerList().isEmpty());
        assertTrue(assessment.getResultList().isEmpty());
        assertNull(assessment.getGlobalResult());
    }

    // Tests para Constructor con parámetros
    @Test
    public void testConstructorWithAllParameters() {
        QuestionAnswers qa = new QuestionAnswers();
        questionAnswersList.add(qa);
        Result result = new Result();
        resultList.add(result);

        Assessment a = new Assessment("Test Assessment", "Test Org", "test@example.com", true, true, 
                questionAnswersList, resultList);

        assertEquals("Test Assessment", a.getName());
        assertEquals("Test Org", a.getOrganization());
        assertEquals("test@example.com", a.getEmail());
        assertTrue(a.isViews());
        assertTrue(a.isDimensions());
        assertEquals(1, a.getAnswerList().size());
        assertEquals(1, a.getResultList().size());
    }

    @Test
    public void testConstructorWithBooleanFalse() {
        Assessment a = new Assessment("Name", "Org", "email@test.com", false, false, 
                new ArrayList<>(), new ArrayList<>());

        assertFalse(a.isViews());
        assertFalse(a.isDimensions());
    }

    @Test
    public void testConstructorWithNullLists() {
        Assessment a = new Assessment("Name", "Org", "email@test.com", true, true, null, null);

        assertNull(a.getAnswerList());
        assertNull(a.getResultList());
    }

    @Test
    public void testConstructorWithNullStrings() {
        Assessment a = new Assessment(null, null, null, true, true, 
                new ArrayList<>(), new ArrayList<>());

        assertNull(a.getName());
        assertNull(a.getOrganization());
        assertNull(a.getEmail());
    }

    // Tests para Name
    @Test
    public void testSetAndGetName() {
        assessment.setName("Security Assessment 2024");
        assertEquals("Security Assessment 2024", assessment.getName());
    }

    @Test
    public void testSetNameToNull() {
        assessment.setName("Assessment");
        assessment.setName(null);
        assertNull(assessment.getName());
    }

    @Test
    public void testSetNameMultipleTimes() {
        assessment.setName("First Name");
        assertEquals("First Name", assessment.getName());
        
        assessment.setName("Second Name");
        assertEquals("Second Name", assessment.getName());
    }

    // Tests para Organization
    @Test
    public void testSetAndGetOrganization() {
        assessment.setOrganization("Tech Company Inc");
        assertEquals("Tech Company Inc", assessment.getOrganization());
    }

    @Test
    public void testSetOrganizationToNull() {
        assessment.setOrganization("Company");
        assessment.setOrganization(null);
        assertNull(assessment.getOrganization());
    }

    // Tests para Email
    @Test
    public void testSetAndGetEmail() {
        assessment.setEmail("contact@company.com");
        assertEquals("contact@company.com", assessment.getEmail());
    }

    @Test
    public void testSetEmailToNull() {
        assessment.setEmail("email@test.com");
        assessment.setEmail(null);
        assertNull(assessment.getEmail());
    }

    @Test
    public void testSetEmailWithDifferentFormats() {
        assessment.setEmail("simple@domain.com");
        assertEquals("simple@domain.com", assessment.getEmail());
        
        assessment.setEmail("user.name+tag@example.co.uk");
        assertEquals("user.name+tag@example.co.uk", assessment.getEmail());
    }

    // Tests para isViews
    @Test
    public void testSetAndGetViews() {
        assessment.setViews(true);
        assertTrue(assessment.isViews());
        
        assessment.setViews(false);
        assertFalse(assessment.isViews());
    }

    @Test
    public void testSetViewsMultipleTimes() {
        assessment.setViews(true);
        assertTrue(assessment.isViews());
        
        assessment.setViews(false);
        assertFalse(assessment.isViews());
        
        assessment.setViews(true);
        assertTrue(assessment.isViews());
    }

    // Tests para isDimensions
    @Test
    public void testSetAndGetDimensions() {
        assessment.setDimensions(true);
        assertTrue(assessment.isDimensions());
        
        assessment.setDimensions(false);
        assertFalse(assessment.isDimensions());
    }

    @Test
    public void testSetDimensionsMultipleTimes() {
        assessment.setDimensions(true);
        assertTrue(assessment.isDimensions());
        
        assessment.setDimensions(false);
        assertFalse(assessment.isDimensions());
        
        assessment.setDimensions(true);
        assertTrue(assessment.isDimensions());
    }

    // Tests para AnswerList
    @Test
    public void testSetAndGetAnswerList() {
        List<QuestionAnswers> list = new ArrayList<>();
        QuestionAnswers qa = new QuestionAnswers();
        list.add(qa);

        assessment.setAnswerList(list);

        assertEquals(1, assessment.getAnswerList().size());
        assertEquals(list, assessment.getAnswerList());
    }

    @Test
    public void testSetAnswerListWithMultipleItems() {
        List<QuestionAnswers> list = new ArrayList<>();
        list.add(new QuestionAnswers());
        list.add(new QuestionAnswers());
        list.add(new QuestionAnswers());

        assessment.setAnswerList(list);

        assertEquals(3, assessment.getAnswerList().size());
    }

    @Test
    public void testSetAnswerListToNull() {
        assessment.setAnswerList(new ArrayList<>());
        assessment.setAnswerList(null);

        assertNull(assessment.getAnswerList());
    }

    @Test
    public void testSetAnswerListToEmptyList() {
        assessment.setAnswerList(new ArrayList<>());

        assertNotNull(assessment.getAnswerList());
        assertTrue(assessment.getAnswerList().isEmpty());
    }

    @Test
    public void testAnswerListInitializedAsEmpty() {
        Assessment a = new Assessment();

        assertNotNull(a.getAnswerList());
        assertTrue(a.getAnswerList().isEmpty());
    }

    // Tests para ResultList
    @Test
    public void testSetAndGetResultList() {
        List<Result> list = new ArrayList<>();
        Result result = new Result();
        list.add(result);

        assessment.setResultList(list);

        assertEquals(1, assessment.getResultList().size());
        assertEquals(list, assessment.getResultList());
    }

    @Test
    public void testSetResultListWithMultipleItems() {
        List<Result> list = new ArrayList<>();
        list.add(new Result());
        list.add(new Result());

        assessment.setResultList(list);

        assertEquals(2, assessment.getResultList().size());
    }

    @Test
    public void testSetResultListToNull() {
        assessment.setResultList(new ArrayList<>());
        assessment.setResultList(null);

        assertNull(assessment.getResultList());
    }

    @Test
    public void testSetResultListToEmptyList() {
        assessment.setResultList(new ArrayList<>());

        assertNotNull(assessment.getResultList());
        assertTrue(assessment.getResultList().isEmpty());
    }

    @Test
    public void testResultListInitializedAsEmpty() {
        Assessment a = new Assessment();

        assertNotNull(a.getResultList());
        assertTrue(a.getResultList().isEmpty());
    }

    // Tests para GlobalResult
    @Test
    public void testSetAndGetGlobalResult() {
        assessment.setGlobalResult("Pass");
        assertEquals("Pass", assessment.getGlobalResult());
    }

    @Test
    public void testSetGlobalResultWithDifferentValues() {
        assessment.setGlobalResult("Pass");
        assertEquals("Pass", assessment.getGlobalResult());
        
        assessment.setGlobalResult("Fail");
        assertEquals("Fail", assessment.getGlobalResult());
        
        assessment.setGlobalResult("Pending");
        assertEquals("Pending", assessment.getGlobalResult());
    }

    @Test
    public void testSetGlobalResultToNull() {
        assessment.setGlobalResult("Pass");
        assessment.setGlobalResult(null);

        assertNull(assessment.getGlobalResult());
    }

    // Tests para toString
    @Test
    public void testToStringWithAllValues() {
        assessment.setName("Final Assessment");
        assessment.setOrganization("MyOrg");
        assessment.setEmail("admin@myorg.com");
        assessment.setViews(true);
        assessment.setDimensions(false);
        assessment.setAnswerList(new ArrayList<>());
        assessment.setResultList(new ArrayList<>());
        assessment.setGlobalResult("Pass");

        String result = assessment.toString();

        assertTrue(result.contains("name=Final Assessment"));
        assertTrue(result.contains("organization=MyOrg"));
        assertTrue(result.contains("email=admin@myorg.com"));
        assertTrue(result.contains("isViews=true"));
        assertTrue(result.contains("isDimensions=false"));
        assertTrue(result.contains("globalResult=Pass"));
    }

    @Test
    public void testToStringWithNullValues() {
        String result = assessment.toString();

        assertTrue(result.contains("name=null"));
        assertTrue(result.contains("organization=null"));
        assertTrue(result.contains("email=null"));
        assertTrue(result.contains("isViews=false"));
        assertTrue(result.contains("isDimensions=false"));
        assertTrue(result.contains("globalResult=null"));
    }

    @Test
    public void testToStringWithLists() {
        List<QuestionAnswers> qaList = new ArrayList<>();
        qaList.add(new QuestionAnswers());
        List<Result> rList = new ArrayList<>();
        rList.add(new Result());

        assessment.setAnswerList(qaList);
        assessment.setResultList(rList);

        String result = assessment.toString();

        assertTrue(result.contains("answerList="));
        assertTrue(result.contains("resultList="));
    }

    // Tests de integración
    @Test
    public void testCompleteAssessmentFlow() {
        assessment.setName("Q1 2024 Security Assessment");
        assessment.setOrganization("Finance Department");
        assessment.setEmail("finance@company.com");
        assessment.setViews(true);
        assessment.setDimensions(true);

        List<QuestionAnswers> answers = new ArrayList<>();
        answers.add(new QuestionAnswers());
        assessment.setAnswerList(answers);

        List<Result> results = new ArrayList<>();
        results.add(new Result());
        assessment.setResultList(results);

        assessment.setGlobalResult("Pass");

        assertEquals("Q1 2024 Security Assessment", assessment.getName());
        assertEquals("Finance Department", assessment.getOrganization());
        assertEquals("finance@company.com", assessment.getEmail());
        assertTrue(assessment.isViews());
        assertTrue(assessment.isDimensions());
        assertEquals(1, assessment.getAnswerList().size());
        assertEquals(1, assessment.getResultList().size());
        assertEquals("Pass", assessment.getGlobalResult());
    }

    @Test
    public void testListModificationAfterSet() {
        List<QuestionAnswers> originalList = new ArrayList<>();
        QuestionAnswers qa1 = new QuestionAnswers();
        originalList.add(qa1);

        assessment.setAnswerList(originalList);
        assertEquals(1, assessment.getAnswerList().size());

        originalList.add(new QuestionAnswers());
        assertEquals(2, assessment.getAnswerList().size());
    }

    @Test
    public void testMultipleAssessmentInstances() {
        Assessment a1 = new Assessment();
        Assessment a2 = new Assessment();

        a1.setName("Assessment 1");
        a2.setName("Assessment 2");

        assertEquals("Assessment 1", a1.getName());
        assertEquals("Assessment 2", a2.getName());
        assertNotEquals(a1.getName(), a2.getName());
    }
}