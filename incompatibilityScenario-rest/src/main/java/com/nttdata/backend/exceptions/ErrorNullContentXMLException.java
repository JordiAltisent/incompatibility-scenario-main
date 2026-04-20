package com.nttdata.backend.exceptions;

@SuppressWarnings("serial")
public class ErrorNullContentXMLException extends Exception {

    /**
     * Default constructor.
     */
    public ErrorNullContentXMLException() {
    }

    /**
     * Constructor with a message.
     *
     * @param message the detail message
     */
    public ErrorNullContentXMLException(String message) {
        super(message);
    }

    /**
     * Constructor with a cause.
     *
     * @param cause the cause of the exception
     */
    public ErrorNullContentXMLException(Throwable cause) {
        super(cause);
    }

    /**
     * Constructor with message and cause.
     *
     * @param message the detail message
     * @param cause the cause of the exception
     */
    public ErrorNullContentXMLException(String message, Throwable cause) {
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
    public ErrorNullContentXMLException(String message, Throwable cause, boolean enableSuppression,
                                        boolean writableStackTrace) {
        super(message, cause, enableSuppression, writableStackTrace);
    }
}
