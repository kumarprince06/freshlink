package com.freshlink.config;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Smoke test: OpenAPI JSON and Swagger UI are reachable without authentication (matches {@link com.freshlink.security.SecurityConfig}).
 */
@SpringBootTest
@AutoConfigureMockMvc
class OpenApiIntegrationTest {

	@Autowired
	private MockMvc mockMvc;

	@Test
	@DisplayName("GET /v3/api-docs returns OpenAPI document")
	void apiDocs_available() throws Exception {
		mockMvc.perform(get("/v3/api-docs"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.openapi").exists());
	}

	@Test
	@DisplayName("GET /swagger-ui.html redirects to Swagger UI index")
	void swaggerUi_available() throws Exception {
		mockMvc.perform(get("/swagger-ui.html"))
				.andExpect(status().isFound())
				.andExpect(header().string("Location", "/swagger-ui/index.html"));
	}

	@Test
	@DisplayName("GET /swagger-ui/index.html serves Swagger UI")
	void swaggerUiIndex_available() throws Exception {
		mockMvc.perform(get("/swagger-ui/index.html"))
				.andExpect(status().isOk());
	}
}
