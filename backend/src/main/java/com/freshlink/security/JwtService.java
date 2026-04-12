package com.freshlink.security;

import com.freshlink.config.JwtProperties;
import com.freshlink.modules.auth.entity.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

/**
 * Creates and validates HS256 JWTs. Subject = user id (string); no DB access here (keeps token handling fast).
 */
@Service
public class JwtService {

	private final JwtProperties properties;
	private final SecretKey key;

	public JwtService(JwtProperties properties) {
		this.properties = properties;
		this.key = Keys.hmacShaKeyFor(properties.secret().getBytes(StandardCharsets.UTF_8));
	}

	/** Builds a signed JWT with subject = user id and expiry from {@link JwtProperties#accessExpirationMs()}. */
	public String generateToken(User user) {
		Date now = new Date();
		Date exp = new Date(now.getTime() + properties.accessExpirationMs());
		return Jwts.builder()
				.subject(String.valueOf(user.getId()))
				.issuedAt(now)
				.expiration(exp)
				.signWith(key)
				.compact();
	}

	/** Returns the JWT subject (user id as string). */
	public String extractSubject(String token) {
		return parseClaims(token).getSubject();
	}

	/** True if signature and expiry are valid (expired tokens return false). */
	public boolean isValid(String token) {
		try {
			parseClaims(token);
			return true;
		} catch (ExpiredJwtException e) {
			return false;
		} catch (Exception e) {
			return false;
		}
	}

	private Claims parseClaims(String token) {
		return Jwts.parser()
				.verifyWith(key)
				.build()
				.parseSignedClaims(token)
				.getPayload();
	}
}
