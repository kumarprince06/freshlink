package com.freshlink.modules.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

/** Triggers password-reset OTP to the given email. */
public record ForgotPasswordRequest(
		@NotBlank @Email String email
) {
}
