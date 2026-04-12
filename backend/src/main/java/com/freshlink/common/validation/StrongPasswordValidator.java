package com.freshlink.common.validation;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

import java.util.regex.Pattern;

/**
 * Enforces length and character-class rules for new passwords (register / reset / change).
 */
public class StrongPasswordValidator implements ConstraintValidator<StrongPassword, String> {

	/**
	 * Uppercase, lowercase, digit, non-alphanumeric, length 6–128.
	 */
	private static final Pattern PATTERN = Pattern.compile(
			"^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9]).{6,128}$");

	@Override
	public boolean isValid(String value, ConstraintValidatorContext context) {
		if (value == null) {
			return false;
		}
		return PATTERN.matcher(value).matches();
	}
}
