package com.freshlink.modules.auth.dto;

import com.freshlink.common.validation.StrongPassword;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Payload for {@code POST /api/v1/auth/register} (new customer signup). */
public record RegisterRequest(
		@NotBlank @Size(max = 255) String name,
		@NotBlank @Email String email,
		@NotBlank @Size(min = 10, max = 20) String phone,
		@NotBlank @StrongPassword String password
) {
}
