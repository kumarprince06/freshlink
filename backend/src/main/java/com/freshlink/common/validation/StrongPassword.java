package com.freshlink.common.validation;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import java.lang.annotation.Documented;
import java.lang.annotation.Retention;
import java.lang.annotation.Target;

import static java.lang.annotation.ElementType.ANNOTATION_TYPE;
import static java.lang.annotation.ElementType.FIELD;
import static java.lang.annotation.ElementType.PARAMETER;
import static java.lang.annotation.RetentionPolicy.RUNTIME;

/**
 * At least 6 characters, max 128, with at least one uppercase letter, one lowercase letter,
 * one digit, and one non-alphanumeric (special) character.
 */
@Documented
@Constraint(validatedBy = StrongPasswordValidator.class)
@Target({ FIELD, PARAMETER, ANNOTATION_TYPE })
@Retention(RUNTIME)
public @interface StrongPassword {

	String message() default "Password must be 6–128 characters and include uppercase, lowercase, a digit, and a special character";

	Class<?>[] groups() default {};

	Class<? extends Payload>[] payload() default {};
}
