package com.freshlink.modules.auth.service;

import com.freshlink.common.exception.ApiException;
import com.freshlink.config.JwtProperties;
import com.freshlink.modules.auth.audit.AuditAction;
import com.freshlink.modules.auth.dto.AuthUserResponse;
import com.freshlink.modules.auth.dto.ChangePasswordRequest;
import com.freshlink.modules.auth.dto.ForgotPasswordRequest;
import com.freshlink.modules.auth.dto.LoginRequest;
import com.freshlink.modules.auth.dto.RefreshTokenRequest;
import com.freshlink.modules.auth.dto.RegisterRequest;
import com.freshlink.modules.auth.dto.ResetPasswordRequest;
import com.freshlink.modules.auth.dto.TokenResponse;
import com.freshlink.modules.auth.dto.VerifyRegistrationRequest;
import com.freshlink.modules.auth.entity.OtpPurpose;
import com.freshlink.modules.auth.entity.OtpToken;
import com.freshlink.modules.auth.entity.RefreshToken;
import com.freshlink.modules.auth.entity.Role;
import com.freshlink.modules.auth.entity.User;
import com.freshlink.modules.auth.repository.OtpTokenRepository;
import com.freshlink.modules.auth.repository.RefreshTokenRepository;
import com.freshlink.modules.auth.repository.RoleRepository;
import com.freshlink.modules.auth.repository.UserRepository;
import com.freshlink.security.JwtService;
import com.freshlink.security.RefreshTokenHasher;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.Locale;
import java.util.Optional;

/**
 * Core authentication and account workflows: registration with email OTP, login, refresh tokens, password reset, and change password.
 * <p>
 * Hot paths that return role names ({@link #login}, {@link #me}) use {@link UserRepository} fetch-join methods
 * so roles load in the same query as the user (no N+1 on {@code user.roles}).
 */
@Service
public class AuthService {

	private static final String STATUS_PENDING = "PENDING_VERIFICATION";
	private static final String STATUS_ACTIVE = "ACTIVE";
	private static final String ROLE_CUSTOMER = "customer";

	private final UserRepository userRepository;
	private final RoleRepository roleRepository;
	private final OtpTokenRepository otpTokenRepository;
	private final RefreshTokenRepository refreshTokenRepository;
	private final PasswordEncoder passwordEncoder;
	private final JwtService jwtService;
	private final JwtProperties jwtProperties;
	private final RefreshTokenHasher refreshTokenHasher;
	private final MailService mailService;
	private final AuditService auditService;
	private final int otpExpirationMinutes;
	private final SecureRandom secureRandom = new SecureRandom();

	public AuthService(
			UserRepository userRepository,
			RoleRepository roleRepository,
			OtpTokenRepository otpTokenRepository,
			RefreshTokenRepository refreshTokenRepository,
			PasswordEncoder passwordEncoder,
			JwtService jwtService,
			JwtProperties jwtProperties,
			RefreshTokenHasher refreshTokenHasher,
			MailService mailService,
			AuditService auditService,
			@Value("${app.auth.otp-expiration-minutes:15}") int otpExpirationMinutes) {
		this.userRepository = userRepository;
		this.roleRepository = roleRepository;
		this.otpTokenRepository = otpTokenRepository;
		this.refreshTokenRepository = refreshTokenRepository;
		this.passwordEncoder = passwordEncoder;
		this.jwtService = jwtService;
		this.jwtProperties = jwtProperties;
		this.refreshTokenHasher = refreshTokenHasher;
		this.mailService = mailService;
		this.auditService = auditService;
		this.otpExpirationMinutes = otpExpirationMinutes;
	}

	/**
	 * Registers a new customer: creates a {@code PENDING_VERIFICATION} user, assigns the {@code customer} role,
	 * persists an OTP row, and sends the code by email (or logs when mail is disabled).
	 */
	@Transactional
	public void register(RegisterRequest req) {
		String email = req.email().toLowerCase(Locale.ROOT).trim();
		if (userRepository.existsByEmail(email)) {
			throw new ApiException(HttpStatus.CONFLICT, "Email already registered");
		}
		if (userRepository.existsByPhone(req.phone())) {
			throw new ApiException(HttpStatus.CONFLICT, "Phone already registered");
		}
		Role customerRole = roleRepository.findByName(ROLE_CUSTOMER)
				.orElseThrow(() -> new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Customer role is not configured"));
		User user = new User();
		user.setName(req.name().trim());
		user.setEmail(email);
		user.setPhone(req.phone());
		user.setPassword(passwordEncoder.encode(req.password()));
		user.setStatus(STATUS_PENDING);
		LocalDateTime now = LocalDateTime.now();
		user.setCreatedAt(now);
		user.setUpdatedAt(now);
		user.getRoles().add(customerRole);
		userRepository.save(user);
		issueOtpAndEmail(user, OtpPurpose.REGISTRATION, "FreshLink — verify your email");
		auditService.record(AuditAction.REGISTER, user.getId(), email, true);
	}

	private void issueOtpAndEmail(User user, OtpPurpose purpose, String emailSubject) {
		invalidateActiveOtp(user, purpose);
		String otp = generateSixDigitOtp();
		OtpToken token = new OtpToken();
		token.setUser(user);
		token.setEmail(user.getEmail());
		token.setCodeHash(passwordEncoder.encode(otp));
		token.setPurpose(purpose);
		token.setExpiresAt(LocalDateTime.now().plusMinutes(otpExpirationMinutes));
		token.setCreatedAt(LocalDateTime.now());
		otpTokenRepository.save(token);
		String body = String.format(
				"Your verification code is: %s%n%nIt expires in %d minute(s).",
				otp,
				otpExpirationMinutes);
		mailService.sendPlainText(user.getEmail(), emailSubject, body);
	}

	private void invalidateActiveOtp(User user, OtpPurpose purpose) {
		otpTokenRepository.findTopByUserAndPurposeAndUsedAtIsNullOrderByCreatedAtDesc(user, purpose)
				.ifPresent(t -> {
					t.setUsedAt(LocalDateTime.now());
					otpTokenRepository.save(t);
				});
	}

	private static String generateSixDigitOtp() {
		SecureRandom random = new SecureRandom();
		return String.format("%06d", random.nextInt(1_000_000));
	}

	@Transactional
	public void verifyRegistration(VerifyRegistrationRequest req) {
		String email = req.email().toLowerCase(Locale.ROOT).trim();
		User user = userRepository.findByEmail(email)
				.orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
		if (!STATUS_PENDING.equals(user.getStatus())) {
			throw new ApiException(HttpStatus.BAD_REQUEST, "Account is not pending verification");
		}
		OtpToken otp = otpTokenRepository
				.findTopByUserAndPurposeAndUsedAtIsNullOrderByCreatedAtDesc(user, OtpPurpose.REGISTRATION)
				.orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "No active verification code"));
		validateOtp(otp, req.otp());
		user.setStatus(STATUS_ACTIVE);
		user.setUpdatedAt(LocalDateTime.now());
		otp.setUsedAt(LocalDateTime.now());
		userRepository.save(user);
		otpTokenRepository.save(otp);
		auditService.record(AuditAction.VERIFY_EMAIL, user.getId(), email, true);
	}

	private void validateOtp(OtpToken otp, String rawOtp) {
		if (otp.getExpiresAt().isBefore(LocalDateTime.now())) {
			throw new ApiException(HttpStatus.BAD_REQUEST, "Code expired");
		}
		if (!passwordEncoder.matches(rawOtp, otp.getCodeHash())) {
			throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid code");
		}
	}

	@Transactional
	public TokenResponse login(LoginRequest req) {
		Optional<User> opt = resolveUserWithRoles(req.identifier().trim());
		if (opt.isEmpty()) {
			auditService.record(AuditAction.LOGIN_FAILURE, null, "unknown identifier", false);
			throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
		}
		User user = opt.get();
		if (!passwordEncoder.matches(req.password(), user.getPassword())) {
			auditService.record(AuditAction.LOGIN_FAILURE, user.getId(), "invalid password", false);
			throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
		}
		if (!STATUS_ACTIVE.equals(user.getStatus())) {
			auditService.record(AuditAction.LOGIN_FAILURE, user.getId(), "account not active", false);
			throw new ApiException(HttpStatus.FORBIDDEN,
					"Account is not active. Complete email verification or contact support.");
		}
		String access = jwtService.generateToken(user);
		String refreshRaw = persistRefreshToken(user);
		auditService.record(AuditAction.LOGIN_SUCCESS, user.getId(), null, true);
		return buildTokenResponse(access, refreshRaw, user);
	}

	/**
	 * Issues a new access token and rotated refresh token; previous refresh row is revoked.
	 */
	@Transactional
	public TokenResponse refresh(RefreshTokenRequest req) {
		String hash = refreshTokenHasher.hash(req.refreshToken());
		Optional<RefreshToken> found = refreshTokenRepository.findByTokenHashAndRevokedAtIsNull(hash);
		if (found.isEmpty()) {
			auditService.record(AuditAction.TOKEN_REFRESH, null, "invalid refresh token", false);
			throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid or expired refresh token");
		}
		RefreshToken rt = found.get();
		if (rt.getExpiresAt().isBefore(LocalDateTime.now())) {
			auditService.record(AuditAction.TOKEN_REFRESH, rt.getUser().getId(), "expired refresh token", false);
			throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid or expired refresh token");
		}
		User user = userRepository.findByIdWithRoles(rt.getUser().getId())
				.orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid or expired refresh token"));
		if (!STATUS_ACTIVE.equals(user.getStatus())) {
			auditService.record(AuditAction.TOKEN_REFRESH, user.getId(), "account not active", false);
			throw new ApiException(HttpStatus.FORBIDDEN, "Account is not active.");
		}
		rt.setRevokedAt(LocalDateTime.now());
		refreshTokenRepository.save(rt);
		String access = jwtService.generateToken(user);
		String refreshRaw = persistRefreshToken(user);
		auditService.record(AuditAction.TOKEN_REFRESH, user.getId(), null, true);
		return buildTokenResponse(access, refreshRaw, user);
	}

	private String persistRefreshToken(User user) {
		byte[] bytes = new byte[32];
		secureRandom.nextBytes(bytes);
		String raw = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
		String tokenHash = refreshTokenHasher.hash(raw);
		RefreshToken rt = new RefreshToken();
		rt.setUser(user);
		rt.setTokenHash(tokenHash);
		rt.setExpiresAt(LocalDateTime.now().plus(Duration.ofMillis(jwtProperties.refreshExpirationMs())));
		rt.setCreatedAt(LocalDateTime.now());
		refreshTokenRepository.save(rt);
		return raw;
	}

	private Optional<User> resolveUserWithRoles(String identifier) {
		if (identifier.contains("@")) {
			return userRepository.findByEmailWithRoles(identifier.toLowerCase(Locale.ROOT));
		}
		return userRepository.findByPhoneWithRoles(identifier);
	}

	private TokenResponse buildTokenResponse(String accessToken, String refreshTokenRaw, User user) {
		return new TokenResponse(
				accessToken,
				"Bearer",
				jwtProperties.accessExpirationMs(),
				refreshTokenRaw,
				jwtProperties.refreshExpirationMs(),
				toAuthUserResponse(user));
	}

	public AuthUserResponse toAuthUserResponse(User user) {
		var roles = user.getRoles().stream().map(Role::getName).toList();
		return new AuthUserResponse(
				user.getId(),
				user.getName(),
				user.getEmail(),
				user.getPhone(),
				user.getStatus(),
				roles);
	}

	@Transactional
	public void forgotPassword(ForgotPasswordRequest req) {
		String email = req.email().toLowerCase(Locale.ROOT).trim();
		userRepository.findByEmail(email).ifPresent(user -> {
			issueOtpAndEmail(user, OtpPurpose.PASSWORD_RESET, "FreshLink — reset your password");
			auditService.record(AuditAction.FORGOT_PASSWORD_REQUEST, user.getId(), email, true);
		});
	}

	@Transactional
	public void resetPassword(ResetPasswordRequest req) {
		String email = req.email().toLowerCase(Locale.ROOT).trim();
		User user = userRepository.findByEmail(email)
				.orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Invalid request"));
		OtpToken otp = otpTokenRepository
				.findTopByUserAndPurposeAndUsedAtIsNullOrderByCreatedAtDesc(user, OtpPurpose.PASSWORD_RESET)
				.orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "No active reset code"));
		validateOtp(otp, req.otp());
		user.setPassword(passwordEncoder.encode(req.newPassword()));
		user.setUpdatedAt(LocalDateTime.now());
		otp.setUsedAt(LocalDateTime.now());
		userRepository.save(user);
		otpTokenRepository.save(otp);
		revokeRefreshTokens(user.getId());
		auditService.record(AuditAction.PASSWORD_RESET, user.getId(), null, true);
	}

	@Transactional
	public void changePassword(ChangePasswordRequest req, Integer userId) {
		User user = userRepository.findById(userId)
				.orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
		if (!passwordEncoder.matches(req.currentPassword(), user.getPassword())) {
			throw new ApiException(HttpStatus.BAD_REQUEST, "Current password is incorrect");
		}
		user.setPassword(passwordEncoder.encode(req.newPassword()));
		user.setUpdatedAt(LocalDateTime.now());
		userRepository.save(user);
		revokeRefreshTokens(userId);
		auditService.record(AuditAction.PASSWORD_CHANGE, userId, null, true);
	}

	private void revokeRefreshTokens(Integer userId) {
		refreshTokenRepository.revokeAllActiveForUser(userId, LocalDateTime.now());
	}

	@Transactional(readOnly = true)
	public AuthUserResponse me(Integer userId) {
		User user = userRepository.findByIdWithRoles(userId)
				.orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
		return toAuthUserResponse(user);
	}
}
