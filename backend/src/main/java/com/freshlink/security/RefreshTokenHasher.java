package com.freshlink.security;

import com.freshlink.config.JwtProperties;
import org.springframework.stereotype.Component;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.HexFormat;

/**
 * Deterministic HMAC-SHA256 fingerprint of the opaque refresh token for storage and lookup (raw token is never stored).
 */
@Component
public class RefreshTokenHasher {

	private final JwtProperties jwtProperties;

	public RefreshTokenHasher(JwtProperties jwtProperties) {
		this.jwtProperties = jwtProperties;
	}

	public String hash(String rawToken) {
		try {
			Mac mac = Mac.getInstance("HmacSHA256");
			mac.init(new SecretKeySpec(jwtProperties.secret().getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
			byte[] out = mac.doFinal(rawToken.getBytes(StandardCharsets.UTF_8));
			return HexFormat.of().formatHex(out);
		} catch (Exception e) {
			throw new IllegalStateException("Could not hash refresh token", e);
		}
	}
}
