package com.freshlink.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Binds {@code app.jwt.*}: signing secret, access-token TTL, refresh-token TTL.
 */
@ConfigurationProperties(prefix = "app.jwt")
public record JwtProperties(
		String secret,
		long accessExpirationMs,
		long refreshExpirationMs
) {
}
