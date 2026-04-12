package com.freshlink.modules.auth.dto;

import java.util.List;

/** Safe user profile for API responses (no password hash). */
public record AuthUserResponse(
		Integer id,
		String name,
		String email,
		String phone,
		String status,
		List<String> roles
) {
}
