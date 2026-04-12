package com.freshlink.modules.auth.repository;

import com.freshlink.modules.auth.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

/**
 * Persistence for {@link User}. Provides {@code JOIN FETCH} queries so auth flows load roles in one round-trip
 * (avoids N+1 when building JWT authorities or API responses that list role names).
 */
public interface UserRepository extends JpaRepository<User, Integer> {

	Optional<User> findByEmail(String email);

	Optional<User> findByPhone(String phone);

	/**
	 * Loads a user and all assigned roles in a single query (eager graph).
	 */
	@Query("SELECT DISTINCT u FROM User u LEFT JOIN FETCH u.roles WHERE u.id = :id")
	Optional<User> findByIdWithRoles(@Param("id") Integer id);

	/**
	 * Same as {@link #findByEmail(String)} but with roles fetched in one query.
	 */
	@Query("SELECT DISTINCT u FROM User u LEFT JOIN FETCH u.roles WHERE u.email = :email")
	Optional<User> findByEmailWithRoles(@Param("email") String email);

	/**
	 * Same as {@link #findByPhone(String)} but with roles fetched in one query.
	 */
	@Query("SELECT DISTINCT u FROM User u LEFT JOIN FETCH u.roles WHERE u.phone = :phone")
	Optional<User> findByPhoneWithRoles(@Param("phone") String phone);

	boolean existsByEmail(String email);

	boolean existsByPhone(String phone);
}
