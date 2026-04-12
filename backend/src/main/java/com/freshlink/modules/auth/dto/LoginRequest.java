package com.freshlink.modules.auth.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Login: {@code identifier} is email or phone; {@code password} is plain (transport should use HTTPS).
 * Complexity rules apply when setting a password (register / reset); login only enforces length bounds
 * so existing accounts remain usable.
 */
public record LoginRequest(
		@NotBlank @Size(max = 255) String identifier,
		@NotBlank @Size(min = 6, max = 128) String password
) {
}
