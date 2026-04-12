package com.freshlink.modules.auth.dto;

/** Login / refresh response: access + opaque refresh token TTLs and embedded user snapshot. */
public record TokenResponse(
		String accessToken,
		String tokenType,
		long expiresInMs,
		String refreshToken,
		long refreshExpiresInMs,
		AuthUserResponse user
) {
}
