package com.freshlink.common.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Standard API envelope: {@code success}, optional {@code data}, optional {@code message} (errors or user-facing hints).
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
@Schema(name = "ApiEnvelope", description = "Standard JSON envelope for every API response")
public class ApiResponse<T> {

	@Schema(description = "Whether the call succeeded")
	private final boolean success;
	@Schema(description = "Payload when success is true")
	private final T data;
	@Schema(description = "Error or informational message when success is false, or hints when success is true")
	private final String message;

	public ApiResponse(boolean success, T data, String message) {
		this.success = success;
		this.data = data;
		this.message = message;
	}

	public static <T> ApiResponse<T> ok(T data) {
		return new ApiResponse<>(true, data, null);
	}

	public static ApiResponse<Void> message(String message) {
		return new ApiResponse<>(true, null, message);
	}

	public static <T> ApiResponse<T> error(String message) {
		return new ApiResponse<>(false, null, message);
	}

	public boolean isSuccess() {
		return success;
	}

	public T getData() {
		return data;
	}

	public String getMessage() {
		return message;
	}
}
