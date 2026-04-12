package com.freshlink.modules.auth.audit;

/**
 * High-signal security events persisted to {@link com.freshlink.modules.auth.entity.AuditLog}.
 */
public enum AuditAction {
	REGISTER,
	VERIFY_EMAIL,
	LOGIN_SUCCESS,
	LOGIN_FAILURE,
	TOKEN_REFRESH,
	PASSWORD_CHANGE,
	PASSWORD_RESET,
	FORGOT_PASSWORD_REQUEST
}
