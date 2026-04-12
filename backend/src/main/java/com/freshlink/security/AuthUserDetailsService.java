package com.freshlink.security;

import com.freshlink.modules.auth.entity.User;
import com.freshlink.modules.auth.repository.UserRepository;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.stream.Collectors;

/**
 * Bridges domain {@link User} entities to Spring Security's {@link UserDetails}.
 * Used by the JWT filter on each authenticated request; loads roles in one query via
 * {@link UserRepository#findByIdWithRoles(Integer)} to avoid N+1.
 */
@Service
public class AuthUserDetailsService implements UserDetailsService {

	private final UserRepository userRepository;

	public AuthUserDetailsService(UserRepository userRepository) {
		this.userRepository = userRepository;
	}

	/**
	 * Loads the user by numeric id (JWT subject) and maps roles to {@code ROLE_*} authorities.
	 *
	 * @param userId string form of the primary key (same value stored in JWT subject)
	 */
	@Override
	@Transactional(readOnly = true)
	public UserDetails loadUserByUsername(String userId) throws UsernameNotFoundException {
		User user = userRepository.findByIdWithRoles(Integer.parseInt(userId))
				.orElseThrow(() -> new UsernameNotFoundException("User not found"));
		var authorities = user.getRoles().stream()
				.map(r -> new SimpleGrantedAuthority("ROLE_" + r.getName().toUpperCase()))
				.collect(Collectors.toSet());
		return org.springframework.security.core.userdetails.User.builder()
				.username(String.valueOf(user.getId()))
				.password(user.getPassword())
				.authorities(authorities)
				.build();
	}
}
