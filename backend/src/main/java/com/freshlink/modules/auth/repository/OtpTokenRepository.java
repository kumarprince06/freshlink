package com.freshlink.modules.auth.repository;

import com.freshlink.modules.auth.entity.OtpPurpose;
import com.freshlink.modules.auth.entity.OtpToken;
import com.freshlink.modules.auth.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/** Stores and queries OTP rows; latest active code per user/purpose is resolved by Spring Data method name. */
public interface OtpTokenRepository extends JpaRepository<OtpToken, Long> {

	/** Latest unused token for this user and purpose (by {@code createdAt}). */
	Optional<OtpToken> findTopByUserAndPurposeAndUsedAtIsNullOrderByCreatedAtDesc(User user, OtpPurpose purpose);
}
