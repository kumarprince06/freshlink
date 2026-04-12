package com.freshlink.modules.auth.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

/**
 * One-time code for email verification or password reset: hashed value, expiry, optional consumption time.
 */
@Entity
@Table(name = "auth_otp_tokens")
@Getter
@Setter
@NoArgsConstructor
public class OtpToken {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(optional = false)
	@JoinColumn(name = "user_id")
	private User user;

	@Column(nullable = false)
	private String email;

	@Column(name = "code_hash", nullable = false, length = 255)
	private String codeHash;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 32)
	private OtpPurpose purpose;

	@Column(name = "expires_at", nullable = false)
	private LocalDateTime expiresAt;

	@Column(name = "used_at")
	private LocalDateTime usedAt;

	@Column(name = "created_at")
	private LocalDateTime createdAt;
}
