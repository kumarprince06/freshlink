package com.freshlink.modules.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Confirms signup: email plus 6-digit OTP from mail. */
public record VerifyRegistrationRequest(
		@NotBlank @Email String email,
		@NotBlank @Size(min = 6, max = 6) String otp
) {
}
