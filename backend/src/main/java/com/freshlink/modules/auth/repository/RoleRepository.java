package com.freshlink.modules.auth.repository;

import com.freshlink.modules.auth.entity.Role;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/** CRUD for {@link com.freshlink.modules.auth.entity.Role} (e.g. {@code admin}, {@code customer}). */
public interface RoleRepository extends JpaRepository<Role, Integer> {

	Optional<Role> findByName(String name);
}
