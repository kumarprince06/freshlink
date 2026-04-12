package com.freshlink.modules.auth.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.freshlink.common.exception.GlobalExceptionHandler;
import com.freshlink.modules.auth.dto.AuthUserResponse;
import com.freshlink.modules.auth.dto.LoginRequest;
import com.freshlink.modules.auth.dto.TokenResponse;
import com.freshlink.modules.auth.service.AuthService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.validation.beanvalidation.LocalValidatorFactoryBean;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Tests {@link AuthController} via standalone {@link MockMvc} (no servlet container; security filters off).
 */
@ExtendWith(MockitoExtension.class)
class AuthControllerTest {

	private MockMvc mockMvc;

	private final ObjectMapper objectMapper = new ObjectMapper();

	@Mock
	private AuthService authService;

	@BeforeEach
	void setUp() {
		LocalValidatorFactoryBean validator = new LocalValidatorFactoryBean();
		validator.afterPropertiesSet();
		mockMvc = MockMvcBuilders.standaloneSetup(new AuthController(authService))
				.setValidator(validator)
				.setControllerAdvice(new GlobalExceptionHandler())
				.build();
	}

	@Test
	@DisplayName("POST /login returns wrapped TokenResponse")
	void login_returnsOk() throws Exception {
		var user = new AuthUserResponse(1, "N", "a@test.com", "9000000000", "ACTIVE", List.of("customer"));
		when(authService.login(any(LoginRequest.class))).thenReturn(
				new TokenResponse("test-jwt", "Bearer", 3600000L, "refresh-token", 86400000L, user));

		mockMvc.perform(post("/api/v1/auth/login")
						.contentType(MediaType.APPLICATION_JSON)
						.content(objectMapper.writeValueAsString(new LoginRequest("a@test.com", "Secret12!"))))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.success").value(true))
				.andExpect(jsonPath("$.data.accessToken").value("test-jwt"))
				.andExpect(jsonPath("$.data.user.email").value("a@test.com"));
	}

	@Test
	@DisplayName("POST /register returns 201")
	void register_returnsCreated() throws Exception {
		String body = """
				{"name":"U","email":"u@test.com","phone":"9876543210","password":"Secret123!"}
				""";

		mockMvc.perform(post("/api/v1/auth/register")
						.contentType(MediaType.APPLICATION_JSON)
						.content(body))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.success").value(true))
				.andExpect(jsonPath("$.message").exists());
	}

	@Test
	@DisplayName("POST /register returns 400 when password is weak")
	void register_validationFails() throws Exception {
		String body = """
				{"name":"U","email":"u@test.com","phone":"9876543210","password":"weak"}
				""";

		mockMvc.perform(post("/api/v1/auth/register")
						.contentType(MediaType.APPLICATION_JSON)
						.content(body))
				.andExpect(status().isUnprocessableEntity())
				.andExpect(jsonPath("$.success").value(false))
				.andExpect(jsonPath("$.message").value("Password must be 6–128 characters and include uppercase, lowercase, a digit, and a special character"));
	}
}
