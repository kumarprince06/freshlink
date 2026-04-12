package com.freshlink.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.media.Content;
import io.swagger.v3.oas.models.media.MediaType;
import io.swagger.v3.oas.models.media.Schema;
import io.swagger.v3.oas.models.responses.ApiResponses;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springdoc.core.customizers.OpenApiCustomizer;
import org.springdoc.core.customizers.OperationCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * OpenAPI 3 / Swagger UI: API metadata, JWT Bearer scheme, shared {@code ApiEnvelope} schema, and common error responses.
 */
@Configuration
public class OpenApiConfig {

	/** Must match {@code @SecurityRequirement(name = ...)} on protected operations. */
	public static final String SECURITY_SCHEME_BEARER_JWT = "bearer-jwt";

	private static final String ENVELOPE_REF = "#/components/schemas/ApiEnvelope";

	@Bean
	public OpenAPI freshlinkOpenAPI() {
		return new OpenAPI()
				.info(new Info()
						.title("FreshLink API")
						.version("1.0.0")
						.description("""
								REST API for FreshLink. Obtain a JWT from `POST /api/v1/auth/login`, then use **Authorize** with a Bearer token.

								All JSON responses use the **ApiEnvelope** schema: `success`, optional `data`, optional `message`. \
								Errors set `success` to `false` and put a human-readable message in `message`.""")
						.contact(new Contact().name("FreshLink")))
				.components(new Components()
						.addSecuritySchemes(SECURITY_SCHEME_BEARER_JWT,
								new SecurityScheme()
										.name(SECURITY_SCHEME_BEARER_JWT)
										.type(SecurityScheme.Type.HTTP)
										.scheme("bearer")
										.bearerFormat("JWT")
										.description("JWT accessToken from POST /api/v1/auth/login.")));
	}

	/** Registers the shared {@code ApiEnvelope} JSON schema used by success and error bodies. */
	@Bean
	public OpenApiCustomizer registerApiEnvelopeSchema() {
		return openApi -> {
			Components components = openApi.getComponents();
			if (components == null) {
				components = new Components();
				openApi.setComponents(components);
			}
			if (components.getSchemas() == null || !components.getSchemas().containsKey("ApiEnvelope")) {
				components.addSchemas("ApiEnvelope", apiEnvelopeSchema());
			}
		};
	}

	/** Documents typical HTTP error responses with the same {@code ApiEnvelope} body shape on every operation. */
	@Bean
	public OperationCustomizer globalErrorResponses() {
		return (operation, handlerMethod) -> {
			ApiResponses responses = operation.getResponses();
			if (responses == null) {
				responses = new ApiResponses();
				operation.setResponses(responses);
			}
			putIfAbsent(responses, "400", envelopeResponse("Bad request — malformed JSON, missing parameters, or invalid values."));
			putIfAbsent(responses, "401", envelopeResponse("Unauthorized — missing or invalid Bearer JWT (or invalid login credentials)."));
			putIfAbsent(responses, "403", envelopeResponse("Forbidden — authenticated but not allowed to access this resource."));
			putIfAbsent(responses, "404", envelopeResponse("Not found — no handler or resource for this path."));
			putIfAbsent(responses, "405", envelopeResponse("Method not allowed for this path."));
			putIfAbsent(responses, "415", envelopeResponse("Unsupported media type."));
			putIfAbsent(responses, "422", envelopeResponse("Unprocessable entity — request body or parameter validation failed."));
			putIfAbsent(responses, "500", envelopeResponse("Internal server error."));
			return operation;
		};
	}

	private static Schema apiEnvelopeSchema() {
		return new Schema()
				.type("object")
				.description("Standard JSON envelope: success flag, optional data, optional message.")
				.addProperty("success", new Schema().type("boolean").description("True when the operation succeeded"))
				.addProperty("data", new Schema().nullable(true).description("Response payload when success is true"))
				.addProperty("message", new Schema().type("string").nullable(true)
						.description("Error text when success is false, or informational text when success is true"));
	}

	private static io.swagger.v3.oas.models.responses.ApiResponse envelopeResponse(String description) {
		Schema ref = new Schema().$ref(ENVELOPE_REF);
		MediaType json = new MediaType().schema(ref);
		Content content = new Content().addMediaType("application/json", json);
		return new io.swagger.v3.oas.models.responses.ApiResponse()
				.description(description)
				.content(content);
	}

	private static void putIfAbsent(
			ApiResponses responses,
			String code,
			io.swagger.v3.oas.models.responses.ApiResponse response) {
		if (!responses.containsKey(code)) {
			responses.addApiResponse(code, response);
		}
	}
}
