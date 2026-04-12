package com.freshlink.modules.auth.repository;

import com.freshlink.modules.auth.entity.RefreshToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.Optional;

public interface RefreshTokenRepository extends JpaRepository<RefreshToken, Long> {

	Optional<RefreshToken> findByTokenHashAndRevokedAtIsNull(String tokenHash);

	@Modifying(clearAutomatically = true, flushAutomatically = true)
	@Query("UPDATE RefreshToken r SET r.revokedAt = :revoked WHERE r.user.id = :userId AND r.revokedAt IS NULL")
	int revokeAllActiveForUser(@Param("userId") Integer userId, @Param("revoked") LocalDateTime revoked);
}
