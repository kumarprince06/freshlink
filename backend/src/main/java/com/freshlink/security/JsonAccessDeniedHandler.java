package com.freshlink.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.freshlink.common.response.ApiResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.MediaType;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;

/**
 * Returns {@link ApiResponse} JSON when an authenticated user is not allowed to access a resource (HTTP 403).
 */
@Component
public class JsonAccessDeniedHandler implements AccessDeniedHandler {

	private static final ObjectMapper OBJECT_MAPPER = new ObjectMapper();

	@Override
	public void handle(
			HttpServletRequest request,
			HttpServletResponse response,
			AccessDeniedException accessDeniedException) throws IOException {
		response.setStatus(HttpServletResponse.SC_FORBIDDEN);
		response.setContentType(MediaType.APPLICATION_JSON_VALUE);
		response.setCharacterEncoding("UTF-8");
		OBJECT_MAPPER.writeValue(
				response.getOutputStream(),
				ApiResponse.error("Access denied."));
	}
}
