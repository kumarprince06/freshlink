package com.freshlink.modules.auth.entity;

/** Why an OTP was issued (drives validation and messaging). */
public enum OtpPurpose {
	REGISTRATION,
	PASSWORD_RESET
}
