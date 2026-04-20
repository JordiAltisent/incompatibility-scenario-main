package com.nttdata.backend.beans;

import org.springframework.http.HttpStatus;

public class ApiError {

    private HttpStatus status;
    private String message;

    /**
     * Constructor with status and message.
     */
    public ApiError(HttpStatus status, String message) {
        super();
        this.status = status;
        this.message = message;
    }

    /**
     * Returns the HTTP status.
     */
    public HttpStatus getStatus() {
        return status;
    }

    /**
     * Sets the HTTP status.
     */
    public void setStatus(HttpStatus status) {
        this.status = status;
    }

    /**
     * Returns the error message.
     */
    public String getMessage() {
        return message;
    }

    /**
     * Sets the error message.
     */
    public void setMessage(String message) {
        this.message = message;
    }

    /**
     * Returns a string representation of the API error.
     */
    @Override
    public String toString() {
        return "ApiError [status=" + status + ", message=" + message + "]";
    }
}
