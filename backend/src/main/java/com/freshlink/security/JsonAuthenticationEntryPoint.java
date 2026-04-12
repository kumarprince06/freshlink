package com.freshlink.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.freshlink.common.response.ApiResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.MediaType;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.stereotype.Component;

import java.io.IOException;

/**
 * Returns {@link ApiResponse} JSON for unauthenticated access to protected routes (HTTP 401).
 */
@Component
public class JsonAuthenticationEntryPoint implements AuthenticationEntryPoint {

	private static final ObjectMapper OBJECT_MAPPER = new ObjectMapper();

	@Override
	public void commence(
			HttpServletRequest request,
			HttpServletResponse response,
			AuthenticationException authException) throws IOException {
		response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
		response.setContentType(MediaType.APPLICATION_JSON_VALUE);
		response.setCharacterEncoding("UTF-8");
		OBJECT_MAPPER.writeValue(
				response.getOutputStream(),
				ApiResponse.error("Authentication required. Send a valid Bearer JWT."));
	}
}
