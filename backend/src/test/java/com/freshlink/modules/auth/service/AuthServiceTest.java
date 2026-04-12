package com.freshlink.modules.auth.service;

import com.freshlink.common.exception.ApiException;
import com.freshlink.config.JwtProperties;
import com.freshlink.modules.auth.audit.AuditAction;
import com.freshlink.modules.auth.dto.ChangePasswordRequest;
import com.freshlink.modules.auth.dto.LoginRequest;
import com.freshlink.modules.auth.dto.RegisterRequest;
import com.freshlink.modules.auth.entity.RefreshToken;
import com.freshlink.modules.auth.entity.Role;
import com.freshlink.modules.auth.entity.User;
import com.freshlink.modules.auth.repository.OtpTokenRepository;
import com.freshlink.modules.auth.repository.RefreshTokenRepository;
import com.freshlink.modules.auth.repository.RoleRepository;
import com.freshlink.modules.auth.repository.UserRepository;
import com.freshlink.security.JwtService;
import com.freshlink.security.RefreshTokenHasher;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.anyBoolean;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * Unit tests for {@link AuthService} with mocked persistence and infrastructure (no Spring context).
 */
@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

	@Mock
	private UserRepository userRepository;
	@Mock
	private RoleRepository roleRepository;
	@Mock
	private OtpTokenRepository otpTokenRepository;
	@Mock
	private RefreshTokenRepository refreshTokenRepository;
	@Mock
	private PasswordEncoder passwordEncoder;
	@Mock
	private JwtService jwtService;
	@Mock
	private RefreshTokenHasher refreshTokenHasher;
	@Mock
	private MailService mailService;
	@Mock
	private AuditService auditService;

	private JwtProperties jwtProperties;
	private AuthService authService;

	@BeforeEach
	void setUp() {
		jwtProperties = new JwtProperties("unit-test-secret-key-32-bytes-min!!", 3_600_000L, 86_400_000L);
		authService = new AuthService(
				userRepository,
				roleRepository,
				otpTokenRepository,
				refreshTokenRepository,
				passwordEncoder,
				jwtService,
				jwtProperties,
				refreshTokenHasher,
				mailService,
				auditService,
				15);
	}

	@Test
	@DisplayName("register throws when email already exists")
	void register_emailConflict() {
		when(userRepository.existsByEmail("x@test.com")).thenReturn(true);

		assertThatThrownBy(() -> authService.register(
				new RegisterRequest("N", "x@test.com", "9876543210", "Aa1!pass")))
				.isInstanceOf(ApiException.class)
				.extracting(ex -> ((ApiException) ex).getStatus())
				.isEqualTo(HttpStatus.CONFLICT);

		verify(userRepository, never()).save(any());
		verify(auditService, never()).record(any(), any(), any(), anyBoolean());
	}

	@Test
	@DisplayName("register persists user and sends OTP mail")
	void register_success() {
		Role customer = new Role();
		customer.setName("customer");
		when(userRepository.existsByEmail("new@test.com")).thenReturn(false);
		when(userRepository.existsByPhone("9123456789")).thenReturn(false);
		when(roleRepository.findByName("customer")).thenReturn(Optional.of(customer));
		when(passwordEncoder.encode(anyString())).thenAnswer(inv -> {
			String raw = inv.getArgument(0);
			return "Secret12!".equals(raw) ? "hashed" : "otp-hash";
		});
		when(userRepository.save(any(User.class))).thenAnswer(inv -> {
			User u = inv.getArgument(0);
			u.setId(42);
			return u;
		});

		authService.register(new RegisterRequest("Name", "new@test.com", "9123456789", "Secret12!"));

		verify(userRepository).save(any(User.class));
		verify(otpTokenRepository).save(any());
		ArgumentCaptor<String> bodyCaptor = ArgumentCaptor.forClass(String.class);
		verify(mailService).sendPlainText(eq("new@test.com"), anyString(), bodyCaptor.capture());
		assertThat(bodyCaptor.getValue()).contains("Your verification code is:");
		verify(auditService).record(eq(AuditAction.REGISTER), eq(42), eq("new@test.com"), eq(true));
	}

	@Test
	@DisplayName("login returns token when credentials and status are valid")
	void login_success() {
		when(refreshTokenHasher.hash(anyString())).thenReturn("hashed-refresh");
		when(refreshTokenRepository.save(any(RefreshToken.class))).thenAnswer(inv -> inv.getArgument(0));
		User user = userWithRoles(1, "a@test.com", "9000000001", "ACTIVE", "hash");
		when(userRepository.findByEmailWithRoles("a@test.com")).thenReturn(Optional.of(user));
		when(passwordEncoder.matches("Secret12!", "hash")).thenReturn(true);
		when(jwtService.generateToken(user)).thenReturn("jwt-value");

		var response = authService.login(new LoginRequest("a@test.com", "Secret12!"));

		assertThat(response.accessToken()).isEqualTo("jwt-value");
		assertThat(response.tokenType()).isEqualTo("Bearer");
		assertThat(response.refreshToken()).isNotBlank();
		assertThat(response.refreshExpiresInMs()).isEqualTo(86_400_000L);
		assertThat(response.user().email()).isEqualTo("a@test.com");
		verify(refreshTokenRepository).save(any(RefreshToken.class));
		verify(auditService).record(eq(AuditAction.LOGIN_SUCCESS), eq(1), isNull(), eq(true));
	}

	@Test
	@DisplayName("login fails when user not found")
	void login_userNotFound() {
		when(userRepository.findByEmailWithRoles("missing@test.com")).thenReturn(Optional.empty());

		assertThatThrownBy(() -> authService.login(new LoginRequest("missing@test.com", "x")))
				.isInstanceOf(ApiException.class)
				.hasFieldOrPropertyWithValue("status", HttpStatus.UNAUTHORIZED);
		verify(auditService).record(eq(AuditAction.LOGIN_FAILURE), isNull(), anyString(), eq(false));
	}

	@Test
	@DisplayName("login fails when password wrong")
	void login_wrongPassword() {
		User user = userWithRoles(1, "a@test.com", "9000000001", "ACTIVE", "hash");
		when(userRepository.findByEmailWithRoles("a@test.com")).thenReturn(Optional.of(user));
		when(passwordEncoder.matches("wrong", "hash")).thenReturn(false);

		assertThatThrownBy(() -> authService.login(new LoginRequest("a@test.com", "wrong")))
				.isInstanceOf(ApiException.class)
				.hasFieldOrPropertyWithValue("status", HttpStatus.UNAUTHORIZED);
		verify(auditService).record(eq(AuditAction.LOGIN_FAILURE), eq(1), anyString(), eq(false));
	}

	@Test
	@DisplayName("login fails when account not active")
	void login_inactive() {
		User user = userWithRoles(1, "a@test.com", "9000000001", "PENDING_VERIFICATION", "hash");
		when(userRepository.findByEmailWithRoles("a@test.com")).thenReturn(Optional.of(user));
		when(passwordEncoder.matches("Secret12!", "hash")).thenReturn(true);

		assertThatThrownBy(() -> authService.login(new LoginRequest("a@test.com", "Secret12!")))
				.isInstanceOf(ApiException.class)
				.hasFieldOrPropertyWithValue("status", HttpStatus.FORBIDDEN);
		verify(auditService).record(eq(AuditAction.LOGIN_FAILURE), eq(1), anyString(), eq(false));
	}

	@Test
	@DisplayName("changePassword updates when current password matches")
	void changePassword_success() {
		User user = userWithRoles(1, "a@test.com", "9000000001", "ACTIVE", "old-hash");
		when(userRepository.findById(1)).thenReturn(Optional.of(user));
		when(passwordEncoder.matches("OldPass12!", "old-hash")).thenReturn(true);
		when(passwordEncoder.encode("NewPass12!")).thenReturn("new-hash");

		authService.changePassword(new ChangePasswordRequest("OldPass12!", "NewPass12!"), 1);

		verify(userRepository).save(any());
		verify(refreshTokenRepository).revokeAllActiveForUser(eq(1), any());
		verify(auditService).record(eq(AuditAction.PASSWORD_CHANGE), eq(1), isNull(), eq(true));
	}

	@Test
	@DisplayName("changePassword fails when current password wrong")
	void changePassword_wrongCurrent() {
		User user = userWithRoles(1, "a@test.com", "9000000001", "ACTIVE", "old-hash");
		when(userRepository.findById(1)).thenReturn(Optional.of(user));
		when(passwordEncoder.matches("wrong", "old-hash")).thenReturn(false);

		assertThatThrownBy(() -> authService.changePassword(new ChangePasswordRequest("wrong", "NewPass12!"), 1))
				.isInstanceOf(ApiException.class)
				.hasFieldOrPropertyWithValue("status", HttpStatus.BAD_REQUEST);
	}

	@Test
	@DisplayName("me returns profile when user exists with roles")
	void me_success() {
		User user = userWithRoles(7, "me@test.com", "9111111111", "ACTIVE", "h");
		when(userRepository.findByIdWithRoles(7)).thenReturn(Optional.of(user));

		var me = authService.me(7);

		assertThat(me.id()).isEqualTo(7);
		assertThat(me.roles()).containsExactly("customer");
	}

	private static User userWithRoles(int id, String email, String phone, String status, String passwordHash) {
		User u = new User();
		u.setId(id);
		u.setName("T");
		u.setEmail(email);
		u.setPhone(phone);
		u.setPassword(passwordHash);
		u.setStatus(status);
		Role r = new Role();
		r.setName("customer");
		u.setRoles(Set.of(r));
		return u;
	}
}
