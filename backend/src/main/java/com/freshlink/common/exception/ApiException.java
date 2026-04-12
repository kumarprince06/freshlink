package com.freshlink.common.exception;

import org.springframework.http.HttpStatus;

/**
 * Application-level error with an HTTP status, mapped to {@link GlobalExceptionHandler}.
 */
public class ApiException extends RuntimeException {

	private final HttpStatus status;

	public ApiException(HttpStatus status, String message) {
		super(message);
		this.status = status;
	}

	public HttpStatus getStatus() {
		return status;
	}
}
