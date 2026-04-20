package com.nttdata.backend.beans;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

public class EnvironmentTest {

    private Environment environment;

    @BeforeEach
    public void setUp() {
        environment = new Environment();
    }

    // Tests para Constructor sin parámetros
    @Test
    public void testDefaultConstructor() {
        assertNotNull(environment);
        assertNull(environment.getSBBName());
        assertNull(environment.getSBBId());
        assertNull(environment.getSpecificationsName());
        assertNull(environment.getSpecificationsId());
    }

    // Tests para Constructor con parámetros
    @Test
    public void testConstructorWithParameters() {
        Environment env = new Environment("SBB-Name", "SBB-001", "Specs-Name", "Specs-001");
        
        assertEquals("SBB-Name", env.getSBBName());
        assertEquals("SBB-001", env.getSBBId());
        assertEquals("Specs-Name", env.getSpecificationsName());
        assertEquals("Specs-001", env.getSpecificationsId());
    }

    @Test
    public void testConstructorWithNullValues() {
        Environment env = new Environment(null, null, null, null);
        
        assertNull(env.getSBBName());
        assertNull(env.getSBBId());
        assertNull(env.getSpecificationsName());
        assertNull(env.getSpecificationsId());
    }

    // Tests para SBBName
    @Test
    public void testSetAndGetSBBName() {
        environment.setSBBName("MyApplication");
        assertEquals("MyApplication", environment.getSBBName());
    }

    @Test
    public void testSetSBBNameToNull() {
        environment.setSBBName("MyApplication");
        environment.setSBBName(null);
        assertNull(environment.getSBBName());
    }

    // Tests para SBBId
    @Test
    public void testSetAndGetSBBId() {
        environment.setSBBId("APP-123");
        assertEquals("APP-123", environment.getSBBId());
    }

    @Test
    public void testSetSBBIdToNull() {
        environment.setSBBId("APP-123");
        environment.setSBBId(null);
        assertNull(environment.getSBBId());
    }

    // Tests para SpecificationsName
    @Test
    public void testSetAndGetSpecificationsName() {
        environment.setSpecificationsName("ReqSpec-v1");
        assertEquals("ReqSpec-v1", environment.getSpecificationsName());
    }

    @Test
    public void testSetSpecificationsNameToNull() {
        environment.setSpecificationsName("ReqSpec-v1");
        environment.setSpecificationsName(null);
        assertNull(environment.getSpecificationsName());
    }

    // Tests para SpecificationsId
    @Test
    public void testSetAndGetSpecificationsId() {
        environment.setSpecificationsId("SPEC-456");
        assertEquals("SPEC-456", environment.getSpecificationsId());
    }

    @Test
    public void testSetSpecificationsIdToNull() {
        environment.setSpecificationsId("SPEC-456");
        environment.setSpecificationsId(null);
        assertNull(environment.getSpecificationsId());
    }

    // Tests para mergeEnvironment
    @Test
    public void testMergeEnvironmentWithAllValues() {
        environment.setSBBName("Original-SBB");
        environment.setSBBId("ID-001");
        environment.setSpecificationsName("Original-Specs");
        environment.setSpecificationsId("SPEC-001");

        Environment newEnvironment = new Environment("New-SBB", "ID-002", "New-Specs", "SPEC-002");
        environment.mergeEnvironment(newEnvironment);

        assertEquals("New-SBB", environment.getSBBName());
        assertEquals("ID-002", environment.getSBBId());
        assertEquals("New-Specs", environment.getSpecificationsName());
        assertEquals("SPEC-002", environment.getSpecificationsId());
    }

    @Test
    public void testMergeEnvironmentWithNullValues() {
        environment.setSBBName("Original-SBB");
        environment.setSBBId("ID-001");
        environment.setSpecificationsName("Original-Specs");
        environment.setSpecificationsId("SPEC-001");

        Environment newEnvironment = new Environment(null, null, null, null);
        environment.mergeEnvironment(newEnvironment);

        assertEquals("Original-SBB", environment.getSBBName());
        assertEquals("ID-001", environment.getSBBId());
        assertEquals("Original-Specs", environment.getSpecificationsName());
        assertEquals("SPEC-001", environment.getSpecificationsId());
    }

    @Test
    public void testMergeEnvironmentWithPartialValues() {
        environment.setSBBName("Original-SBB");
        environment.setSBBId("ID-001");
        environment.setSpecificationsName("Original-Specs");
        environment.setSpecificationsId("SPEC-001");

        Environment newEnvironment = new Environment(null, "ID-002", "New-Specs", null);
        environment.mergeEnvironment(newEnvironment);

        assertEquals("Original-SBB", environment.getSBBName());
        assertEquals("ID-002", environment.getSBBId());
        assertEquals("New-Specs", environment.getSpecificationsName());
        assertEquals("SPEC-001", environment.getSpecificationsId());
    }

    @Test
    public void testMergeEnvironmentWithEmptyObject() {
        environment.setSBBName("Original-SBB");
        environment.setSBBId("ID-001");

        Environment newEnvironment = new Environment();
        environment.mergeEnvironment(newEnvironment);

        assertEquals("Original-SBB", environment.getSBBName());
        assertEquals("ID-001", environment.getSBBId());
    }

    // Tests para toString
    @Test
    public void testToStringWithAllValues() {
        environment.setSBBName("MyApp");
        environment.setSBBId("APP-001");
        environment.setSpecificationsName("Specs-v1");
        environment.setSpecificationsId("SPEC-001");

        String expected = "Environment [SBBName=MyApp, SBBId=APP-001, specificationsName=Specs-v1, specificationsId=SPEC-001]";
        assertEquals(expected, environment.toString());
    }

    @Test
    public void testToStringWithNullValues() {
        String expected = "Environment [SBBName=null, SBBId=null, specificationsName=null, specificationsId=null]";
        assertEquals(expected, environment.toString());
    }

    @Test
    public void testToStringWithMixedValues() {
        environment.setSBBName("MyApp");
        environment.setSpecificationsId("SPEC-001");

        String expected = "Environment [SBBName=MyApp, SBBId=null, specificationsName=null, specificationsId=SPEC-001]";
        assertEquals(expected, environment.toString());
    }
}