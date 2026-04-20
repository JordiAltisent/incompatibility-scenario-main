package com.nttdata.backend.beans;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

public class CriteriaTest {

    private Criteria criteria;

    @BeforeEach
    public void setUp() {
        criteria = new Criteria();
    }

    // Tests para Constructor sin parámetros
    @Test
    public void testDefaultConstructor() {
        assertNotNull(criteria);
        assertNull(criteria.getTitle());
        assertNull(criteria.getQuestionId());
        assertNull(criteria.getAnswer());
        assertNull(criteria.getEffort());
        assertNull(criteria.getAdditionalEffort());
        assertNull(criteria.getImpact());
        assertNull(criteria.getAdditionalImpact());
        assertNull(criteria.getAdditionalComments());
        assertNull(criteria.getResult());
    }

    // Tests para Constructor con parámetros
    @Test
    public void testConstructorWithAllParameters() {
        Criteria c = new Criteria("Security Assessment", 101, "Yes", "High", "Extra effort", 
                "Critical", "Additional impact", "Comments here", "Pass");
        
        assertEquals("Security Assessment", c.getTitle());
        assertEquals(Integer.valueOf(101), c.getQuestionId());
        assertEquals("Yes", c.getAnswer());
        assertEquals("High", c.getEffort());
        assertEquals("Extra effort", c.getAdditionalEffort());
        assertEquals("Critical", c.getImpact());
        assertEquals("Additional impact", c.getAdditionalImpact());
        assertEquals("Comments here", c.getAdditionalComments());
        assertEquals("Pass", c.getResult());
    }

    @Test
    public void testConstructorWithNullValues() {
        Criteria c = new Criteria(null, null, null, null, null, null, null, null, null);
        
        assertNull(c.getTitle());
        assertNull(c.getQuestionId());
        assertNull(c.getAnswer());
        assertNull(c.getEffort());
        assertNull(c.getAdditionalEffort());
        assertNull(c.getImpact());
        assertNull(c.getAdditionalImpact());
        assertNull(c.getAdditionalComments());
        assertNull(c.getResult());
    }

    @Test
    public void testConstructorWithPartialValues() {
        Criteria c = new Criteria("Title", 50, null, "Low", null, "Medium", null, null, "Fail");
        
        assertEquals("Title", c.getTitle());
        assertEquals(Integer.valueOf(50), c.getQuestionId());
        assertNull(c.getAnswer());
        assertEquals("Low", c.getEffort());
        assertNull(c.getAdditionalEffort());
        assertEquals("Medium", c.getImpact());
        assertNull(c.getAdditionalImpact());
        assertNull(c.getAdditionalComments());
        assertEquals("Fail", c.getResult());
    }

    // Tests para Title
    @Test
    public void testSetAndGetTitle() {
        criteria.setTitle("Performance Test");
        assertEquals("Performance Test", criteria.getTitle());
    }

    @Test
    public void testSetTitleToNull() {
        criteria.setTitle("Performance Test");
        criteria.setTitle(null);
        assertNull(criteria.getTitle());
    }

    // Tests para QuestionId
    @Test
    public void testSetAndGetQuestionId() {
        criteria.setQuestionId(42);
        assertEquals(Integer.valueOf(42), criteria.getQuestionId());
    }

    @Test
    public void testSetQuestionIdWithZero() {
        criteria.setQuestionId(0);
        assertEquals(Integer.valueOf(0), criteria.getQuestionId());
    }

    @Test
    public void testSetQuestionIdWithNegativeNumber() {
        criteria.setQuestionId(-5);
        assertEquals(Integer.valueOf(-5), criteria.getQuestionId());
    }

    @Test
    public void testSetQuestionIdToNull() {
        criteria.setQuestionId(42);
        criteria.setQuestionId(null);
        assertNull(criteria.getQuestionId());
    }

    // Tests para Answer
    @Test
    public void testSetAndGetAnswer() {
        criteria.setAnswer("Yes");
        assertEquals("Yes", criteria.getAnswer());
    }

    @Test
    public void testSetAnswerToNull() {
        criteria.setAnswer("No");
        criteria.setAnswer(null);
        assertNull(criteria.getAnswer());
    }

    // Tests para Effort
    @Test
    public void testSetAndGetEffort() {
        criteria.setEffort("Medium");
        assertEquals("Medium", criteria.getEffort());
    }

    @Test
    public void testSetEffortToNull() {
        criteria.setEffort("High");
        criteria.setEffort(null);
        assertNull(criteria.getEffort());
    }

    // Tests para AdditionalEffort
    @Test
    public void testSetAndGetAdditionalEffort() {
        criteria.setAdditionalEffort("Significant extra work required");
        assertEquals("Significant extra work required", criteria.getAdditionalEffort());
    }

    @Test
    public void testSetAdditionalEffortToNull() {
        criteria.setAdditionalEffort("Extra effort");
        criteria.setAdditionalEffort(null);
        assertNull(criteria.getAdditionalEffort());
    }

    // Tests para Impact
    @Test
    public void testSetAndGetImpact() {
        criteria.setImpact("High");
        assertEquals("High", criteria.getImpact());
    }

    @Test
    public void testSetImpactToNull() {
        criteria.setImpact("Low");
        criteria.setImpact(null);
        assertNull(criteria.getImpact());
    }

    // Tests para AdditionalImpact
    @Test
    public void testSetAndGetAdditionalImpact() {
        criteria.setAdditionalImpact("Affects multiple systems");
        assertEquals("Affects multiple systems", criteria.getAdditionalImpact());
    }

    @Test
    public void testSetAdditionalImpactToNull() {
        criteria.setAdditionalImpact("Impacts performance");
        criteria.setAdditionalImpact(null);
        assertNull(criteria.getAdditionalImpact());
    }

    // Tests para AdditionalComments
    @Test
    public void testSetAndGetAdditionalComments() {
        criteria.setAdditionalComments("This needs further review");
        assertEquals("This needs further review", criteria.getAdditionalComments());
    }

    @Test
    public void testSetAdditionalCommentsToNull() {
        criteria.setAdditionalComments("Review needed");
        criteria.setAdditionalComments(null);
        assertNull(criteria.getAdditionalComments());
    }

    // Tests para Result
    @Test
    public void testSetAndGetResult() {
        criteria.setResult("Pass");
        assertEquals("Pass", criteria.getResult());
    }

    @Test
    public void testSetResultWithDifferentValues() {
        criteria.setResult("Fail");
        assertEquals("Fail", criteria.getResult());
        
        criteria.setResult("Pending");
        assertEquals("Pending", criteria.getResult());
    }

    @Test
    public void testSetResultToNull() {
        criteria.setResult("Pass");
        criteria.setResult(null);
        assertNull(criteria.getResult());
    }

    // Tests para toString
    @Test
    public void testToStringWithAllValues() {
        criteria.setTitle("Security Check");
        criteria.setQuestionId(10);
        criteria.setAnswer("Yes");
        criteria.setEffort("High");
        criteria.setAdditionalEffort("Extra");
        criteria.setImpact("Critical");
        criteria.setAdditionalImpact("Multiple");
        criteria.setAdditionalComments("Important");
        criteria.setResult("Pass");

        String result = criteria.toString();
        
        assertTrue(result.contains("title=Security Check"));
        assertTrue(result.contains("questionId=10"));
        assertTrue(result.contains("answer=Yes"));
        assertTrue(result.contains("effort=High"));
        assertTrue(result.contains("additionalEffort=Extra"));
        assertTrue(result.contains("impact=Critical"));
        assertTrue(result.contains("additionalImpact=Multiple"));
        assertTrue(result.contains("additionalComments=Important"));
        assertTrue(result.contains("result=Pass"));
    }

    @Test
    public void testToStringWithNullValues() {
        String result = criteria.toString();
        
        assertTrue(result.contains("title=null"));
        assertTrue(result.contains("questionId=null"));
        assertTrue(result.contains("answer=null"));
        assertTrue(result.contains("effort=null"));
        assertTrue(result.contains("additionalEffort=null"));
        assertTrue(result.contains("impact=null"));
        assertTrue(result.contains("additionalImpact=null"));
        assertTrue(result.contains("additionalComments=null"));
        assertTrue(result.contains("result=null"));
    }

    @Test
    public void testToStringWithMixedValues() {
        criteria.setTitle("Test Title");
        criteria.setQuestionId(25);
        criteria.setResult("Fail");

        String result = criteria.toString();
        
        assertTrue(result.contains("title=Test Title"));
        assertTrue(result.contains("questionId=25"));
        assertTrue(result.contains("answer=null"));
        assertTrue(result.contains("result=Fail"));
    }

    @Test
    public void testToStringFormat() {
        Criteria c = new Criteria("Test", 1, "Y", "L", "E", "I", "AI", "C", "P");
        String expected = "Criteria [title=Test, questionId=1, answer=Y, effort=L, additionalEffort=E, impact=I, additionalImpact=AI, additionalComments=C, result=P]";
        
        assertEquals(expected, c.toString());
    }

    // Tests adicionales de integración
    @Test
    public void testMultipleSettersAndGetters() {
        criteria.setTitle("Integration Test");
        criteria.setQuestionId(100);
        criteria.setAnswer("Yes");
        criteria.setEffort("Medium");
        criteria.setAdditionalEffort("Some extra");
        criteria.setImpact("Moderate");
        criteria.setAdditionalImpact("System wide");
        criteria.setAdditionalComments("Review comments");
        criteria.setResult("Pass");

        assertEquals("Integration Test", criteria.getTitle());
        assertEquals(Integer.valueOf(100), criteria.getQuestionId());
        assertEquals("Yes", criteria.getAnswer());
        assertEquals("Medium", criteria.getEffort());
        assertEquals("Some extra", criteria.getAdditionalEffort());
        assertEquals("Moderate", criteria.getImpact());
        assertEquals("System wide", criteria.getAdditionalImpact());
        assertEquals("Review comments", criteria.getAdditionalComments());
        assertEquals("Pass", criteria.getResult());
    }

    @Test
    public void testOverwriteValues() {
        criteria.setTitle("First Title");
        assertEquals("First Title", criteria.getTitle());
        
        criteria.setTitle("Second Title");
        assertEquals("Second Title", criteria.getTitle());
        
        criteria.setQuestionId(10);
        assertEquals(Integer.valueOf(10), criteria.getQuestionId());
        
        criteria.setQuestionId(20);
        assertEquals(Integer.valueOf(20), criteria.getQuestionId());
    }
}