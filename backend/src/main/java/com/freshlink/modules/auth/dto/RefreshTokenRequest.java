package com.freshlink.modules.auth.dto;

import jakarta.validation.constraints.NotBlank;

/** Body for {@code POST /api/v1/auth/refresh}. */
public record RefreshTokenRequest(@NotBlank String refreshToken) {
}
