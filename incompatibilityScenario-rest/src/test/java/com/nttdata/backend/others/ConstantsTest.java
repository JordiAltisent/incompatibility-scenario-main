package com.nttdata.backend.others;

import org.junit.jupiter.api.Test;

import java.lang.reflect.Constructor;
import java.lang.reflect.InvocationTargetException;

import static org.junit.jupiter.api.Assertions.*;

public class ConstantsTest {

    // Tests para evitar instanciación de la clase utility
    @Test
    public void testConstantsCannotBeInstantiated() throws Exception {
        Constructor<Constants> constructor = Constants.class.getDeclaredConstructor();
        assertTrue(java.lang.reflect.Modifier.isPrivate(constructor.getModifiers()));
        
        constructor.setAccessible(true);
        InvocationTargetException exception = assertThrows(InvocationTargetException.class, 
                                                           constructor::newInstance);
        
        assertTrue(exception.getCause() instanceof UnsupportedOperationException);
    }

    @Test
    public void testConstantsExceptionMessage() throws Exception {
        Constructor<Constants> constructor = Constants.class.getDeclaredConstructor();
        constructor.setAccessible(true);
        
        InvocationTargetException exception = assertThrows(InvocationTargetException.class, 
                                                           constructor::newInstance);
        
        assertEquals("This is a utility class and cannot be instantiated", 
                     exception.getCause().getMessage());
    }

    // Tests para XPath Constants
    @Test
    public void testXPathElementConstant() {
        assertNotNull(Constants.XPATH_ELEMENT);
        assertEquals("//element", Constants.XPATH_ELEMENT);
    }

    @Test
    public void testXPathRelationshipsConstant() {
        assertNotNull(Constants.XPATH_RELATIONSHIPS);
        assertEquals("//relationships", Constants.XPATH_RELATIONSHIPS);
    }

    @Test
    public void testXPathPropertyDefinitionConstant() {
        assertNotNull(Constants.XPATH_PROPERTY_DEFINITION);
        assertEquals("//propertyDefinition", Constants.XPATH_PROPERTY_DEFINITION);
    }

    // Tests para Node Constants
    @Test
    public void testNodePropertiesConstant() {
        assertNotNull(Constants.NODE_PROPERTIES);
        assertEquals("properties", Constants.NODE_PROPERTIES);
    }

    // Tests para Attribute Name Constants
    @Test
    public void testAttributeDefRefConstant() {
        assertNotNull(Constants.ATRIBUTE_DEF_REF);
        assertEquals("propertyDefinitionRef", Constants.ATRIBUTE_DEF_REF);
    }

    @Test
    public void testAttributeNameConstant() {
        assertNotNull(Constants.ATRIBUTE_NAME);
        assertEquals("name", Constants.ATRIBUTE_NAME);
    }

    @Test
    public void testAttributeEiraConceptConstant() {
        assertNotNull(Constants.ATRIBUTE_EIRA_CONCEPT);
        assertEquals("eira:concept", Constants.ATRIBUTE_EIRA_CONCEPT);
    }

    @Test
    public void testAttributeDctTypeConstant() {
        assertNotNull(Constants.ATRIBUTE_DCT_TYPE);
        assertEquals("dct:type", Constants.ATRIBUTE_DCT_TYPE);
    }

    @Test
    public void testAttributeTypeConstant() {
        assertNotNull(Constants.ATRIBUTE_TYPE);
        assertEquals("propid-3", Constants.ATRIBUTE_TYPE);
    }

    @Test
    public void testAttributeConceptConstant() {
        assertNotNull(Constants.ATRIBUTE_CONCEPT);
        assertEquals("propid-5", Constants.ATRIBUTE_CONCEPT);
    }

    @Test
    public void testAttributeIdentifierConstant() {
        assertNotNull(Constants.ATRIBUTE_IDENTIFIER);
        assertEquals("identifier", Constants.ATRIBUTE_IDENTIFIER);
    }

    @Test
    public void testAttributeRelationshipConstant() {
        assertNotNull(Constants.ATRIBUTE_RELATIONSHIP);
        assertEquals("relationship", Constants.ATRIBUTE_RELATIONSHIP);
    }

    // Tests para Incompatibility Constants
    @Test
    public void testNoIncompatibilityConstant() {
        assertNotNull(Constants.NO_INCOMPATIBILITY);
        assertEquals("Not Incompatible", Constants.NO_INCOMPATIBILITY);
    }

    @Test
    public void testLowIncompatibilityConstant() {
        assertNotNull(Constants.LOW_INCOMPATIBILITY);
        assertEquals("Slightly Incompatible", Constants.LOW_INCOMPATIBILITY);
    }

    @Test
    public void testMediumLowIncompatibilityConstant() {
        assertNotNull(Constants.MEDIUM_LOW_INCOMPATIBILITY);
        assertEquals("Moderately Low Incompatible", Constants.MEDIUM_LOW_INCOMPATIBILITY);
    }

    @Test
    public void testMediumIncompatibilityConstant() {
        assertNotNull(Constants.MEDIUM_INCOMPATIBILITY);
        assertEquals("Moderately Incompatible", Constants.MEDIUM_INCOMPATIBILITY);
    }

    @Test
    public void testHighMediumIncompatibilityConstant() {
        assertNotNull(Constants.HIGH_MEDIUN_INCOMPATIBILITY);
        assertEquals("Considerably Medium Incompatible", Constants.HIGH_MEDIUN_INCOMPATIBILITY);
    }

    @Test
    public void testHighIncompatibilityConstant() {
        assertNotNull(Constants.HIGH_INCOMPATIBILITY);
        assertEquals("Considerably Incompatible", Constants.HIGH_INCOMPATIBILITY);
    }

    @Test
    public void testIncompatibilityConstant() {
        assertNotNull(Constants.INCOMPATIBILITY);
        assertEquals("Incompatible", Constants.INCOMPATIBILITY);
    }

    // Tests para Yes/No Constants
    @Test
    public void testYesConstant() {
        assertNotNull(Constants.YES);
        assertEquals("yes", Constants.YES);
    }

    @Test
    public void testNoConstant() {
        assertNotNull(Constants.NO);
        assertEquals("no", Constants.NO);
    }

    // Tests para Applicability Constants
    @Test
    public void testNotApplicableConstant() {
        assertNotNull(Constants.NOT_APPLICABLE);
        assertEquals("Not applicable", Constants.NOT_APPLICABLE);
    }

    // Tests para Level Constants
    @Test
    public void testLowConstant() {
        assertNotNull(Constants.LOW);
        assertEquals("low", Constants.LOW);
    }

    @Test
    public void testMediumConstant() {
        assertNotNull(Constants.MEDIUM);
        assertEquals("medium", Constants.MEDIUM);
    }

    @Test
    public void testHighConstant() {
        assertNotNull(Constants.HIGH);
        assertEquals("high", Constants.HIGH);
    }

    @Test
    public void testNoneConstant() {
        assertNotNull(Constants.NONE);
        assertEquals("none", Constants.NONE);
    }

    // Tests para File Path Constants
    @Test
    public void testResultsCombinationJsonPathConstant() {
        assertNotNull(Constants.RESULTS_COMBINATION_JSON);
        assertEquals("", 
                     Constants.RESULTS_COMBINATION_JSON);
    }

    // Tests para validar que todas las constantes son únicas
    @Test
    public void testAllXPathConstantsAreUnique() {
        assertNotEquals(Constants.XPATH_ELEMENT, Constants.XPATH_RELATIONSHIPS);
        assertNotEquals(Constants.XPATH_ELEMENT, Constants.XPATH_PROPERTY_DEFINITION);
        assertNotEquals(Constants.XPATH_RELATIONSHIPS, Constants.XPATH_PROPERTY_DEFINITION);
    }

    @Test
    public void testAllAttributeConstantsAreUnique() {
        assertNotEquals(Constants.ATRIBUTE_DEF_REF, Constants.ATRIBUTE_NAME);
        assertNotEquals(Constants.ATRIBUTE_NAME, Constants.ATRIBUTE_EIRA_CONCEPT);
        assertNotEquals(Constants.ATRIBUTE_EIRA_CONCEPT, Constants.ATRIBUTE_DCT_TYPE);
        assertNotEquals(Constants.ATRIBUTE_IDENTIFIER, Constants.ATRIBUTE_RELATIONSHIP);
    }

    @Test
    public void testAllIncompatibilityConstantsAreUnique() {
        assertNotEquals(Constants.NO_INCOMPATIBILITY, Constants.LOW_INCOMPATIBILITY);
        assertNotEquals(Constants.LOW_INCOMPATIBILITY, Constants.MEDIUM_LOW_INCOMPATIBILITY);
        assertNotEquals(Constants.MEDIUM_LOW_INCOMPATIBILITY, Constants.MEDIUM_INCOMPATIBILITY);
        assertNotEquals(Constants.MEDIUM_INCOMPATIBILITY, Constants.HIGH_MEDIUN_INCOMPATIBILITY);
        assertNotEquals(Constants.HIGH_MEDIUN_INCOMPATIBILITY, Constants.HIGH_INCOMPATIBILITY);
        assertNotEquals(Constants.HIGH_INCOMPATIBILITY, Constants.INCOMPATIBILITY);
    }

    @Test
    public void testAllLevelConstantsAreUnique() {
        assertNotEquals(Constants.LOW, Constants.MEDIUM);
        assertNotEquals(Constants.MEDIUM, Constants.HIGH);
        assertNotEquals(Constants.HIGH, Constants.NONE);
    }

    // Tests para validar que las constantes no están vacías
    @Test
    public void testAllConstantsAreNotEmpty() {
        assertFalse(Constants.XPATH_ELEMENT.isEmpty());
        assertFalse(Constants.XPATH_RELATIONSHIPS.isEmpty());
        assertFalse(Constants.XPATH_PROPERTY_DEFINITION.isEmpty());
        assertFalse(Constants.NODE_PROPERTIES.isEmpty());
        assertFalse(Constants.ATRIBUTE_DEF_REF.isEmpty());
        assertFalse(Constants.ATRIBUTE_NAME.isEmpty());
        assertFalse(Constants.ATRIBUTE_EIRA_CONCEPT.isEmpty());
        assertFalse(Constants.ATRIBUTE_DCT_TYPE.isEmpty());
        assertFalse(Constants.ATRIBUTE_TYPE.isEmpty());
        assertFalse(Constants.ATRIBUTE_CONCEPT.isEmpty());
        assertFalse(Constants.ATRIBUTE_IDENTIFIER.isEmpty());
        assertFalse(Constants.ATRIBUTE_RELATIONSHIP.isEmpty());
        assertFalse(Constants.NO_INCOMPATIBILITY.isEmpty());
        assertFalse(Constants.LOW_INCOMPATIBILITY.isEmpty());
        assertFalse(Constants.MEDIUM_LOW_INCOMPATIBILITY.isEmpty());
        assertFalse(Constants.MEDIUM_INCOMPATIBILITY.isEmpty());
        assertFalse(Constants.HIGH_MEDIUN_INCOMPATIBILITY.isEmpty());
        assertFalse(Constants.HIGH_INCOMPATIBILITY.isEmpty());
        assertFalse(Constants.INCOMPATIBILITY.isEmpty());
        assertFalse(Constants.YES.isEmpty());
        assertFalse(Constants.NO.isEmpty());
        assertFalse(Constants.NOT_APPLICABLE.isEmpty());
        assertFalse(Constants.LOW.isEmpty());
        assertFalse(Constants.MEDIUM.isEmpty());
        assertFalse(Constants.HIGH.isEmpty());
        assertFalse(Constants.NONE.isEmpty());
        assertFalse(Constants.RESULTS_COMBINATION_JSON.isEmpty());
    }

    // Tests para verificar tipos de constantes
    @Test
    public void testAllConstantsAreStrings() {
        assertTrue(Constants.XPATH_ELEMENT instanceof String);
        assertTrue(Constants.YES instanceof String);
        assertTrue(Constants.INCOMPATIBILITY instanceof String);
    }

    // Tests para verificar valores específicos de XPath
    @Test
    public void testXPathConstantsHaveCorrectFormat() {
        assertTrue(Constants.XPATH_ELEMENT.startsWith("//"));
        assertTrue(Constants.XPATH_RELATIONSHIPS.startsWith("//"));
        assertTrue(Constants.XPATH_PROPERTY_DEFINITION.startsWith("//"));
    }

    // Tests para validar que constantes case-sensitive son correctas
    @Test
    public void testCaseSensitiveConstantsMatch() {
        assertEquals("yes", Constants.YES);
        assertEquals("no", Constants.NO);
        assertEquals("Not applicable", Constants.NOT_APPLICABLE);
        assertEquals("low", Constants.LOW);
        assertEquals("medium", Constants.MEDIUM);
        assertEquals("high", Constants.HIGH);
    }
}