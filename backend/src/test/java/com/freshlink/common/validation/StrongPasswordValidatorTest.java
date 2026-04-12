package com.freshlink.common.validation;

import jakarta.validation.Validation;
import jakarta.validation.Validator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import static org.assertj.core.api.Assertions.assertThat;

class StrongPasswordValidatorTest {

	private Validator validator;

	@BeforeEach
	void setUp() {
		validator = Validation.buildDefaultValidatorFactory().getValidator();
	}

	@ParameterizedTest
	@ValueSource(strings = { "Aa1!xx", "Str0ng!Pass", "Z9#abcd" })
	@DisplayName("accepts passwords meeting policy")
	void valid(String password) {
		var dto = new StrongPasswordDto(password);
		assertThat(validator.validate(dto)).isEmpty();
	}

	@ParameterizedTest
	@ValueSource(strings = {
			"short1!",      // no uppercase
			"NOLOWER1!",    // no lowercase
			"NoDigits!!",   // no digit
			"NoSpecial1",   // no special
			"Hi1!",         // too short (< 6)
	})
	@DisplayName("rejects passwords breaking policy")
	void invalid(String password) {
		var dto = new StrongPasswordDto(password);
		assertThat(validator.validate(dto)).isNotEmpty();
	}

	@Test
	@DisplayName("rejects null")
	void nullValue() {
		var dto = new StrongPasswordDto(null);
		assertThat(validator.validate(dto)).isNotEmpty();
	}

	private record StrongPasswordDto(@StrongPassword String password) {
	}
}
