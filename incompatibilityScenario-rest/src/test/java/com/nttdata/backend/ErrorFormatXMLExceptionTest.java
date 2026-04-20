package com.nttdata.backend;

import static org.junit.jupiter.api.Assertions.*;

import java.io.IOException;

import org.junit.jupiter.api.Test;

import com.nttdata.backend.exceptions.ErrorFormatXMLException;

import org.junit.jupiter.api.DisplayName;

@DisplayName("Tests para ErrorFormatXMLException")
class ErrorFormatXMLExceptionTest {

	// Test coverage focuses on constructor variants and exception chaining.

	@Test
	@DisplayName("Debe crear excepción sin argumentos")
	void testConstructorNoArgs() {
		ErrorFormatXMLException exception = new ErrorFormatXMLException();
		assertNotNull(exception);
		assertNull(exception.getMessage());
		assertNull(exception.getCause());
	}

	@Test
	@DisplayName("Debe crear excepción con mensaje")
	void testConstructorWithMessage() {
		String message = "Error en formato XML";
		ErrorFormatXMLException exception = new ErrorFormatXMLException(message);
		
		assertNotNull(exception);
		assertEquals(message, exception.getMessage());
		assertNull(exception.getCause());
	}

	@Test
	@DisplayName("Debe crear excepción con mensaje vacío")
	void testConstructorWithEmptyMessage() {
		String message = "";
		ErrorFormatXMLException exception = new ErrorFormatXMLException(message);
		
		assertNotNull(exception);
		assertEquals(message, exception.getMessage());
	}

	@Test
	@DisplayName("Debe crear excepción con causa")
	void testConstructorWithCause() {
		Throwable cause = new IllegalArgumentException("Argumento inválido");
		ErrorFormatXMLException exception = new ErrorFormatXMLException(cause);
		
		assertNotNull(exception);
		assertEquals(cause, exception.getCause());
		assertTrue(exception.getMessage().contains("IllegalArgumentException"));
	}

	@Test
	@DisplayName("Debe crear excepción con mensaje y causa")
	void testConstructorWithMessageAndCause() {
		String message = "Error al procesar XML";
		Throwable cause = new RuntimeException("Runtime error");
		ErrorFormatXMLException exception = new ErrorFormatXMLException(message, cause);
		
		assertNotNull(exception);
		assertEquals(message, exception.getMessage());
		assertEquals(cause, exception.getCause());
	}

	@Test
	@DisplayName("Debe crear excepción con todos los parámetros deshabilitando supresión")
	void testConstructorFullWithSuppressionDisabled() {
		String message = "Error XML completo";
		Throwable cause = new IOException("IO error");
		ErrorFormatXMLException exception = new ErrorFormatXMLException(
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
		String message = "Error XML con supresión";
		Throwable cause = new Exception("Exception cause");
		ErrorFormatXMLException exception = new ErrorFormatXMLException(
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
		ErrorFormatXMLException exception = new ErrorFormatXMLException();
		assertInstanceOf(Exception.class, exception);
	}

	@Test
	@DisplayName("Debe poder ser capturada como Exception")
	void testCatchAsException() {
		try {
			throw new ErrorFormatXMLException("Test exception");
		} catch (Exception e) {
			assertInstanceOf(ErrorFormatXMLException.class, e);
			assertEquals("Test exception", e.getMessage());
		}
	}

	@Test
	@DisplayName("Debe mantener la cadena de causas")
	void testExceptionChain() {
		Throwable cause1 = new IOException("IO error");
		Throwable cause2 = new ErrorFormatXMLException("XML error", cause1);
		ErrorFormatXMLException exception = new ErrorFormatXMLException("Top level", cause2);
		
		assertEquals("Top level", exception.getMessage());
		assertEquals(cause2, exception.getCause());
		assertEquals(cause1, exception.getCause().getCause());
	}

	@Test
	@DisplayName("Debe permitir mensaje nulo")
	void testConstructorWithNullMessage() {
		ErrorFormatXMLException exception = new ErrorFormatXMLException((String) null);
		assertNotNull(exception);
		assertNull(exception.getMessage());
	}

	@Test
	@DisplayName("Debe permitir causa nula")
	void testConstructorWithNullCause() {
		ErrorFormatXMLException exception = new ErrorFormatXMLException("Mensaje", null);
		assertNotNull(exception);
		assertEquals("Mensaje", exception.getMessage());
		assertNull(exception.getCause());
	}
}