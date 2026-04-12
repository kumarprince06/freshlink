package com.freshlink.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * Runs once per request: reads {@code Authorization: Bearer}, validates JWT, and populates the security context
 * by loading {@link UserDetails} (single DB round-trip with roles via {@link AuthUserDetailsService}).
 */
@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

	private final JwtService jwtService;
	private final AuthUserDetailsService authUserDetailsService;

	public JwtAuthenticationFilter(JwtService jwtService, AuthUserDetailsService authUserDetailsService) {
		this.jwtService = jwtService;
		this.authUserDetailsService = authUserDetailsService;
	}

	/**
	 * Extracts Bearer token, validates it, sets {@link org.springframework.security.core.Authentication} when valid.
	 * Invalid or missing tokens leave the context empty (anonymous) so public endpoints still work.
	 */
	@Override
	protected void doFilterInternal(
			@NonNull HttpServletRequest request,
			@NonNull HttpServletResponse response,
			@NonNull FilterChain filterChain) throws ServletException, IOException {
		String header = request.getHeader(HttpHeaders.AUTHORIZATION);
		if (header == null || !header.startsWith("Bearer ")) {
			filterChain.doFilter(request, response);
			return;
		}
		String token = header.substring(7);
		if (!jwtService.isValid(token)) {
			filterChain.doFilter(request, response);
			return;
		}
		String subject = jwtService.extractSubject(token);
		if (SecurityContextHolder.getContext().getAuthentication() == null) {
			UserDetails userDetails = authUserDetailsService.loadUserByUsername(subject);
			var auth = new UsernamePasswordAuthenticationToken(
					userDetails, null, userDetails.getAuthorities());
			auth.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
			SecurityContextHolder.getContext().setAuthentication(auth);
		}
		filterChain.doFilter(request, response);
	}
}
