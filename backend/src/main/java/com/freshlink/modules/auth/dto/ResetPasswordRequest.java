package com.freshlink.modules.auth.dto;

import com.freshlink.common.validation.StrongPassword;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Completes reset: email, OTP from forgot-password, and new password. */
public record ResetPasswordRequest(
		@NotBlank @Email String email,
		@NotBlank @Size(min = 6, max = 6) String otp,
		@NotBlank @StrongPassword String newPassword
) {
}
