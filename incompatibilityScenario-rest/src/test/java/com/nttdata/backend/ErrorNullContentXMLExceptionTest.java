package com.nttdata.backend;

import static org.junit.jupiter.api.Assertions.*;

import org.junit.jupiter.api.Test;

import com.nttdata.backend.exceptions.ErrorNullContentXMLException;

import org.junit.jupiter.api.DisplayName;

@DisplayName("Tests para ErrorNullContentXMLException")
class ErrorNullContentXMLExceptionTest {

	// Test coverage focuses on constructor variants and exception chaining.

	@Test
	@DisplayName("Debe crear excepción sin argumentos")
	void testConstructorNoArgs() {
		ErrorNullContentXMLException exception = new ErrorNullContentXMLException();
		assertNotNull(exception);
		assertNull(exception.getMessage());
		assertNull(exception.getCause());
	}

	@Test
	@DisplayName("Debe crear excepción con mensaje")
	void testConstructorWithMessage() {
		String message = "Contenido XML es nulo";
		ErrorNullContentXMLException exception = new ErrorNullContentXMLException(message);
		
		assertNotNull(exception);
		assertEquals(message, exception.getMessage());
		assertNull(exception.getCause());
	}

	@Test
	@DisplayName("Debe crear excepción con mensaje vacío")
	void testConstructorWithEmptyMessage() {
		String message = "";
		ErrorNullContentXMLException exception = new ErrorNullContentXMLException(message);
		
		assertNotNull(exception);
		assertEquals(message, exception.getMessage());
	}

	@Test
	@DisplayName("Debe crear excepción con causa")
	void testConstructorWithCause() {
		Throwable cause = new NullPointerException("Puntero nulo");
		ErrorNullContentXMLException exception = new ErrorNullContentXMLException(cause);
		
		assertNotNull(exception);
		assertEquals(cause, exception.getCause());
		assertTrue(exception.getMessage().contains("NullPointerException"));
	}

	@Test
	@DisplayName("Debe crear excepción con mensaje y causa")
	void testConstructorWithMessageAndCause() {
		String message = "El contenido del XML no puede ser nulo";
		Throwable cause = new IllegalArgumentException("Argumento inválido");
		ErrorNullContentXMLException exception = new ErrorNullContentXMLException(message, cause);
		
		assertNotNull(exception);
		assertEquals(message, exception.getMessage());
		assertEquals(cause, exception.getCause());
	}

	@Test
	@DisplayName("Debe crear excepción con todos los parámetros deshabilitando supresión")
	void testConstructorFullWithSuppressionDisabled() {
		String message = "Contenido nulo detectado";
		Throwable cause = new RuntimeException("Runtime error");
		ErrorNullContentXMLException exception = new ErrorNullContentXMLException(
			message, 
			cause, 
			false, 
			false
		);
		
		assertNotNull(exception);
		assertEquals(message, exception.getMessage());
		assertEquals(cause, exception.getCause());
	}

	@Test
	@DisplayName("Debe crear excepción con todos los parámetros habilitando supresión")
	void testConstructorFullWithSuppressionEnabled() {
		String message = "Contenido nulo con supresión habilitada";
		Throwable cause = new Exception("Exception cause");
		ErrorNullContentXMLException exception = new ErrorNullContentXMLException(
			message, 
			cause, 
			true, 
			true
		);
		
		assertNotNull(exception);
		assertEquals(message, exception.getMessage());
		assertEquals(cause, exception.getCause());
	}

	@Test
	@DisplayName("Debe ser instancia de Exception")
	void testIsExceptionInstance() {
		ErrorNullContentXMLException exception = new ErrorNullContentXMLException();
		assertInstanceOf(Exception.class, exception);
	}

	@Test
	@DisplayName("Debe poder ser capturada como Exception")
	void testCatchAsException() {
		try {
			throw new ErrorNullContentXMLException("Contenido nulo");
		} catch (Exception e) {
			assertInstanceOf(ErrorNullContentXMLException.class, e);
			assertEquals("Contenido nulo", e.getMessage());
		}
	}

	@Test
	@DisplayName("Debe mantener la cadena de causas")
	void testExceptionChain() {
		Throwable cause1 = new NullPointerException("Null pointer");
		Throwable cause2 = new ErrorNullContentXMLException("Null content", cause1);
		ErrorNullContentXMLException exception = new ErrorNullContentXMLException("Top level", cause2);
		
		assertEquals("Top level", exception.getMessage());
		assertEquals(cause2, exception.getCause());
		assertEquals(cause1, exception.getCause().getCause());
	}

	@Test
	@DisplayName("Debe permitir mensaje nulo")
	void testConstructorWithNullMessage() {
		ErrorNullContentXMLException exception = new ErrorNullContentXMLException((String) null);
		assertNotNull(exception);
		assertNull(exception.getMessage());
	}

	@Test
	@DisplayName("Debe permitir causa nula")
	void testConstructorWithNullCause() {
		ErrorNullContentXMLException exception = new ErrorNullContentXMLException("Mensaje", null);
		assertNotNull(exception);
		assertEquals("Mensaje", exception.getMessage());
		assertNull(exception.getCause());
	}

	@Test
	@DisplayName("Debe diferenciar entre múltiples instancias")
	void testMultipleInstances() {
		ErrorNullContentXMLException exception1 = new ErrorNullContentXMLException("Error 1");
		ErrorNullContentXMLException exception2 = new ErrorNullContentXMLException("Error 2");
		
		assertNotEquals(exception1.getMessage(), exception2.getMessage());
		assertNotSame(exception1, exception2);
	}
}