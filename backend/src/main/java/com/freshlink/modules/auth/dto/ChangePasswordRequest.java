package com.freshlink.modules.auth.dto;

import com.freshlink.common.validation.StrongPassword;
import jakarta.validation.constraints.NotBlank;

/** Authenticated user changes password (requires current password). */
public record ChangePasswordRequest(
		@NotBlank String currentPassword,
		@NotBlank @StrongPassword String newPassword
) {
}
