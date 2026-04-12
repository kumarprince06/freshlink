package com.freshlink.modules.auth.controller;

import com.freshlink.common.response.ApiResponse;
import com.freshlink.config.OpenApiConfig;
import com.freshlink.modules.auth.dto.AuthUserResponse;
import com.freshlink.modules.auth.dto.ChangePasswordRequest;
import com.freshlink.modules.auth.dto.ForgotPasswordRequest;
import com.freshlink.modules.auth.dto.LoginRequest;
import com.freshlink.modules.auth.dto.RefreshTokenRequest;
import com.freshlink.modules.auth.dto.RegisterRequest;
import com.freshlink.modules.auth.dto.ResetPasswordRequest;
import com.freshlink.modules.auth.dto.TokenResponse;
import com.freshlink.modules.auth.dto.VerifyRegistrationRequest;
import com.freshlink.modules.auth.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * HTTP API for authentication: registration, email verification, login, password reset, and session profile.
 * Protected routes require header {@code Authorization: Bearer} plus the JWT; subject is the numeric user id.
 */
@RestController
@RequestMapping("/api/v1/auth")
@Validated
@Tag(name = "Authentication", description = "Sign up, sign in (JWT), email OTP, and password management")
public class AuthController {

	private final AuthService authService;

	public AuthController(AuthService authService) {
		this.authService = authService;
	}

	@Operation(summary = "Register", description = "Creates a pending account and emails a 6-digit OTP to verify email.")
	@PostMapping("/register")
	public ResponseEntity<ApiResponse<Void>> register(@Valid @RequestBody RegisterRequest request) {
		authService.register(request);
		return ResponseEntity.status(HttpStatus.CREATED)
				.body(ApiResponse.message("Check your email for the verification code."));
	}

	@Operation(summary = "Verify registration", description = "Submits email + OTP from mail; activates the account.")
	@PostMapping("/verify-registration")
	public ResponseEntity<ApiResponse<Void>> verifyRegistration(@Valid @RequestBody VerifyRegistrationRequest request) {
		authService.verifyRegistration(request);
		return ResponseEntity.ok(ApiResponse.message("Email verified. You can sign in."));
	}

	@Operation(summary = "Login", description = "Returns access + refresh tokens and user profile. Identifier is email or phone.")
	@PostMapping("/login")
	public ResponseEntity<ApiResponse<TokenResponse>> login(@Valid @RequestBody LoginRequest request) {
		return ResponseEntity.ok(ApiResponse.ok(authService.login(request)));
	}

	@Operation(summary = "Refresh tokens", description = "Exchanges a valid refresh token for a new access token and a rotated refresh token.")
	@PostMapping("/refresh")
	public ResponseEntity<ApiResponse<TokenResponse>> refresh(@Valid @RequestBody RefreshTokenRequest request) {
		return ResponseEntity.ok(ApiResponse.ok(authService.refresh(request)));
	}

	@Operation(summary = "Forgot password", description = "Sends password-reset OTP if the email is registered (same response always).")
	@PostMapping("/forgot-password")
	public ResponseEntity<ApiResponse<Void>> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
		authService.forgotPassword(request);
		return ResponseEntity.ok(ApiResponse.message("If an account exists for this email, a reset code was sent."));
	}

	@Operation(summary = "Reset password", description = "Sets a new password using email + OTP from forgot-password.")
	@PostMapping("/reset-password")
	public ResponseEntity<ApiResponse<Void>> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
		authService.resetPassword(request);
		return ResponseEntity.ok(ApiResponse.message("Password updated. You can sign in."));
	}

	@Operation(summary = "Change password", description = "Authenticated user; requires current password.")
	@SecurityRequirement(name = OpenApiConfig.SECURITY_SCHEME_BEARER_JWT)
	@PostMapping("/change-password")
	public ResponseEntity<ApiResponse<Void>> changePassword(
			Authentication authentication,
			@Valid @RequestBody ChangePasswordRequest request) {
		Integer userId = Integer.parseInt(authentication.getName());
		authService.changePassword(request, userId);
		return ResponseEntity.ok(ApiResponse.message("Password changed."));
	}

	@Operation(summary = "Current user", description = "Returns profile and roles for the JWT subject.")
	@SecurityRequirement(name = OpenApiConfig.SECURITY_SCHEME_BEARER_JWT)
	@GetMapping("/me")
	public ResponseEntity<ApiResponse<AuthUserResponse>> me(Authentication authentication) {
		Integer userId = Integer.parseInt(authentication.getName());
		return ResponseEntity.ok(ApiResponse.ok(authService.me(userId)));
	}
}
