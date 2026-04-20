package com.nttdata.backend.beans;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

public class AnswerTest {

    private Answer answer;

    @BeforeEach
    public void setUp() {
        answer = new Answer();
    }

    // Tests para Constructor sin parámetros
    @Test
    public void testDefaultConstructor() {
        assertNotNull(answer);
        assertEquals("", answer.getId());
        assertEquals("", answer.getText());
        assertEquals(0, answer.getValue());
        assertFalse(answer.getChecked());
    }

    @Test
    public void testDefaultConstructorValuesAreNotNull() {
        assertNotNull(answer.getId());
        assertNotNull(answer.getText());
        assertNotNull(answer.getValue());
        assertNotNull(answer.getChecked());
    }

    // Tests para Constructor con parámetros
    @Test
    public void testConstructorWithAllParameters() {
        Answer a = new Answer("ANS001", "Yes", 1, true);

        assertEquals("ANS001", a.getId());
        assertEquals("Yes", a.getText());
        assertEquals(1, a.getValue());
        assertTrue(a.getChecked());
    }

    @Test
    public void testConstructorWithDifferentNumberTypes() {
        Answer a1 = new Answer("ID1", "Text1", 100, true);
        assertEquals(100, a1.getValue());

        Answer a2 = new Answer("ID2", "Text2", 50.5, false);
        assertEquals(50.5, a2.getValue());

        Answer a3 = new Answer("ID3", "Text3", 0L, true);
        assertEquals(0L, a3.getValue());
    }

    @Test
    public void testConstructorWithNullValues() {
        Answer a = new Answer(null, null, null, null);

        assertNull(a.getId());
        assertNull(a.getText());
        assertNull(a.getValue());
        assertNull(a.getChecked());
    }

    @Test
    public void testConstructorWithEmptyStrings() {
        Answer a = new Answer("", "", 0, false);

        assertEquals("", a.getId());
        assertEquals("", a.getText());
        assertEquals(0, a.getValue());
        assertFalse(a.getChecked());
    }

    @Test
    public void testConstructorWithMixedNullAndValues() {
        Answer a = new Answer("ANS001", null, 5, true);

        assertEquals("ANS001", a.getId());
        assertNull(a.getText());
        assertEquals(5, a.getValue());
        assertTrue(a.getChecked());
    }

    // Tests para Id
    @Test
    public void testSetAndGetId() {
        answer.setId("ANSWER_123");
        assertEquals("ANSWER_123", answer.getId());
    }

    @Test
    public void testSetIdToEmptyString() {
        answer.setId("ANSWER_123");
        answer.setId("");
        assertEquals("", answer.getId());
    }

    @Test
    public void testSetIdToNull() {
        answer.setId("ANSWER_123");
        answer.setId(null);
        assertNull(answer.getId());
    }

    @Test
    public void testSetIdWithSpecialCharacters() {
        answer.setId("ANS-001_@#$");
        assertEquals("ANS-001_@#$", answer.getId());
    }

    @Test
    public void testSetIdMultipleTimes() {
        answer.setId("First");
        assertEquals("First", answer.getId());

        answer.setId("Second");
        assertEquals("Second", answer.getId());

        answer.setId("Third");
        assertEquals("Third", answer.getId());
    }

    // Tests para Text
    @Test
    public void testSetAndGetText() {
        answer.setText("This is a sample answer");
        assertEquals("This is a sample answer", answer.getText());
    }

    @Test
    public void testSetTextToEmptyString() {
        answer.setText("Sample text");
        answer.setText("");
        assertEquals("", answer.getText());
    }

    @Test
    public void testSetTextToNull() {
        answer.setText("Sample text");
        answer.setText(null);
        assertNull(answer.getText());
    }

    @Test
    public void testSetTextWithLongString() {
        String longText = "This is a very long text that contains multiple sentences and words. " +
                "It is used to test if the setter and getter work correctly with longer strings.";
        answer.setText(longText);
        assertEquals(longText, answer.getText());
    }

    @Test
    public void testSetTextWithSpecialCharacters() {
        answer.setText("Text with special chars: @#$%^&*()");
        assertEquals("Text with special chars: @#$%^&*()", answer.getText());
    }

    @Test
    public void testSetTextMultipleTimes() {
        answer.setText("First text");
        assertEquals("First text", answer.getText());

        answer.setText("Second text");
        assertEquals("Second text", answer.getText());

        answer.setText("Third text");
        assertEquals("Third text", answer.getText());
    }

    // Tests para Value (Number)
    @Test
    public void testSetAndGetValueWithInteger() {
        answer.setValue(42);
        assertEquals(42, answer.getValue());
    }

    @Test
    public void testSetAndGetValueWithDouble() {
        answer.setValue(3.14);
        assertEquals(3.14, answer.getValue());
    }

    @Test
    public void testSetAndGetValueWithLong() {
        answer.setValue(1000L);
        assertEquals(1000L, answer.getValue());
    }

    @Test
    public void testSetAndGetValueWithFloat() {
        answer.setValue(2.5f);
        assertEquals(2.5f, answer.getValue());
    }

    @Test
    public void testSetAndGetValueWithZero() {
        answer.setValue(0);
        assertEquals(0, answer.getValue());
    }

    @Test
    public void testSetAndGetValueWithNegativeNumber() {
        answer.setValue(-15);
        assertEquals(-15, answer.getValue());
    }

    @Test
    public void testSetAndGetValueWithNegativeDouble() {
        answer.setValue(-5.5);
        assertEquals(-5.5, answer.getValue());
    }

    @Test
    public void testSetValueToNull() {
        answer.setValue(100);
        answer.setValue(null);
        assertNull(answer.getValue());
    }

    @Test
    public void testSetValueMultipleTimes() {
        answer.setValue(10);
        assertEquals(10, answer.getValue());

        answer.setValue(20.5);
        assertEquals(20.5, answer.getValue());

        answer.setValue(30L);
        assertEquals(30L, answer.getValue());
    }

    @Test
    public void testSetValueWithLargeNumber() {
        answer.setValue(999999999);
        assertEquals(999999999, answer.getValue());
    }

    // Tests para Checked
    @Test
    public void testSetAndGetCheckedTrue() {
        answer.setChecked(true);
        assertTrue(answer.getChecked());
    }

    @Test
    public void testSetAndGetCheckedFalse() {
        answer.setChecked(false);
        assertFalse(answer.getChecked());
    }

    @Test
    public void testSetCheckedMultipleTimes() {
        answer.setChecked(true);
        assertTrue(answer.getChecked());

        answer.setChecked(false);
        assertFalse(answer.getChecked());

        answer.setChecked(true);
        assertTrue(answer.getChecked());
    }

    @Test
    public void testSetCheckedToNull() {
        answer.setChecked(true);
        answer.setChecked(null);
        assertNull(answer.getChecked());
    }

    @Test
    public void testSetCheckedFromNullToTrue() {
        answer.setChecked(null);
        assertNull(answer.getChecked());

        answer.setChecked(true);
        assertTrue(answer.getChecked());
    }

    // Tests de integración
    @Test
    public void testCompleteAnswerFlow() {
        answer.setId("ANS_COMPLETE_001");
        answer.setText("Complete answer text");
        answer.setValue(100);
        answer.setChecked(true);

        assertEquals("ANS_COMPLETE_001", answer.getId());
        assertEquals("Complete answer text", answer.getText());
        assertEquals(100, answer.getValue());
        assertTrue(answer.getChecked());
    }

    @Test
    public void testAnswerWithAllFieldsModified() {
        answer.setId("ID1");
        answer.setText("Text1");
        answer.setValue(50);
        answer.setChecked(true);

        answer.setId("ID2");
        answer.setText("Text2");
        answer.setValue(75);
        answer.setChecked(false);

        assertEquals("ID2", answer.getId());
        assertEquals("Text2", answer.getText());
        assertEquals(75, answer.getValue());
        assertFalse(answer.getChecked());
    }

    @Test
    public void testMultipleAnswerInstances() {
        Answer a1 = new Answer("ID1", "Text1", 10, true);
        Answer a2 = new Answer("ID2", "Text2", 20, false);
        Answer a3 = new Answer("ID3", "Text3", 30, true);

        assertEquals("ID1", a1.getId());
        assertEquals("ID2", a2.getId());
        assertEquals("ID3", a3.getId());

        assertEquals(10, a1.getValue());
        assertEquals(20, a2.getValue());
        assertEquals(30, a3.getValue());

        assertTrue(a1.getChecked());
        assertFalse(a2.getChecked());
        assertTrue(a3.getChecked());
    }

    @Test
    public void testAnswerWithDifferentNumberFormats() {
        Answer a1 = new Answer("A1", "Integer", 42, false);
        Answer a2 = new Answer("A2", "Double", 3.14159, true);
        Answer a3 = new Answer("A3", "Long", 1234567890L, false);

        assertNotNull(a1.getValue());
        assertNotNull(a2.getValue());
        assertNotNull(a3.getValue());

        assertTrue(a1.getValue() instanceof Number);
        assertTrue(a2.getValue() instanceof Number);
        assertTrue(a3.getValue() instanceof Number);
    }

    @Test
    public void testAnswerStateTransitions() {
        answer.setId("TRANS_001");
        answer.setText("Initial");
        answer.setValue(1);
        answer.setChecked(false);

        assertEquals("TRANS_001", answer.getId());
        assertEquals("Initial", answer.getText());
        assertEquals(1, answer.getValue());
        assertFalse(answer.getChecked());

        answer.setChecked(true);
        assertTrue(answer.getChecked());

        answer.setValue(2);
        assertEquals(2, answer.getValue());

        answer.setText("Updated");
        assertEquals("Updated", answer.getText());

        answer.setId("TRANS_002");
        assertEquals("TRANS_002", answer.getId());
    }

    @Test
    public void testAnswerIndependence() {
        Answer answer1 = new Answer("ID1", "Text1", 100, true);
        Answer answer2 = new Answer("ID2", "Text2", 200, false);

        answer1.setId("MODIFIED_ID1");

        assertEquals("MODIFIED_ID1", answer1.getId());
        assertEquals("ID2", answer2.getId());
        assertNotEquals(answer1.getId(), answer2.getId());
    }
}