package com.freshlink.config;

import com.freshlink.modules.auth.entity.Role;
import com.freshlink.modules.auth.entity.User;
import com.freshlink.modules.auth.repository.RoleRepository;
import com.freshlink.modules.auth.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

/**
 * Idempotent startup seed: ensures {@code customer} and {@code admin} roles exist and creates a default admin user
 * when no user exists with the configured email or phone (development / first deploy convenience).
 */
@Component
public class AdminUserDataSeeder implements CommandLineRunner {

	private final UserRepository userRepository;
	private final RoleRepository roleRepository;
	private final PasswordEncoder passwordEncoder;

	@Value("${app.seeder.admin.email:kumarprince.s0611@zohomail.in}")
	private String adminEmail;

	@Value("${app.seeder.admin.phone:8902466321}")
	private String adminPhone;

	@Value("${app.seeder.admin.password:Prince@123}")
	private String adminPlainPassword;

	@Value("${app.seeder.admin.name:Admin}")
	private String adminName;

	@Value("${app.seeder.admin.role:admin}")
	private String adminRoleName;

	public AdminUserDataSeeder(
			UserRepository userRepository,
			RoleRepository roleRepository,
			PasswordEncoder passwordEncoder) {
		this.userRepository = userRepository;
		this.roleRepository = roleRepository;
		this.passwordEncoder = passwordEncoder;
	}

	/** Creates roles if missing, then admin user if none exists for configured email/phone. */
	@Override
	@Transactional
	public void run(String... args) {
		roleRepository.findByName("customer").orElseGet(() -> {
			Role role = new Role();
			role.setName("customer");
			role.setDescription("Registered customer");
			return roleRepository.save(role);
		});

		Role adminRole = roleRepository.findByName(adminRoleName).orElseGet(() -> {
			Role role = new Role();
			role.setName(adminRoleName);
			role.setDescription("Administrator");
			return roleRepository.save(role);
		});

		if (userRepository.findByEmail(adminEmail).isPresent()) {
			return;
		}
		if (userRepository.findByPhone(adminPhone).isPresent()) {
			return;
		}

		User admin = new User();
		admin.setName(adminName);
		admin.setEmail(adminEmail);
		admin.setPhone(adminPhone);
		admin.setPassword(passwordEncoder.encode(adminPlainPassword));
		admin.setStatus("ACTIVE");
		LocalDateTime now = LocalDateTime.now();
		admin.setCreatedAt(now);
		admin.setUpdatedAt(now);
		admin.getRoles().add(adminRole);
		userRepository.save(admin);
	}
}
