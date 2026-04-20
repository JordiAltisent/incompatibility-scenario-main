package com.nttdata.backend.exceptions;

@SuppressWarnings("serial")
public class ErrorFormatXMLException extends Exception {

    /**
     * Default constructor.
     */
    public ErrorFormatXMLException() {
    }

    /**
     * Constructor with a message.
     *
     * @param message the detail message
     */
    public ErrorFormatXMLException(String message) {
        super(message);
    }

    /**
     * Constructor with a cause.
     *
     * @param cause the cause of the exception
     */
    public ErrorFormatXMLException(Throwable cause) {
        super(cause);
    }

    /**
     * Constructor with message and cause.
     *
     * @param message the detail message
     * @param cause the cause of the exception
     */
    public ErrorFormatXMLException(String message, Throwable cause) {
        super(message, cause);
    }

    /**
     * Full constructor with message, cause, suppression enabled, and writable stack trace.
     *
     * @param message the detail message
     * @param cause the cause of the exception
     * @param enableSuppression whether suppression is enabled
     * @param writableStackTrace whether the stack trace should be writable
     */
    public ErrorFormatXMLException(String message, Throwable cause, boolean enableSuppression,
                                   boolean writableStackTrace) {
        super(message, cause, enableSuppression, writableStackTrace);
    }
}
