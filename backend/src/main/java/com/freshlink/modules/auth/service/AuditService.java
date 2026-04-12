package com.freshlink.modules.auth.service;

import com.freshlink.modules.auth.audit.AuditAction;
import com.freshlink.modules.auth.entity.AuditLog;
import com.freshlink.modules.auth.repository.AuditLogRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import jakarta.servlet.http.HttpServletRequest;
import java.time.LocalDateTime;
import java.util.Optional;

/**
 * Persists security audit events in a separate transaction so failures on the main flow still leave a trail.
 */
@Service
public class AuditService {

	private final AuditLogRepository auditLogRepository;

	public AuditService(AuditLogRepository auditLogRepository) {
		this.auditLogRepository = auditLogRepository;
	}

	@Transactional(propagation = Propagation.REQUIRES_NEW)
	public void record(AuditAction action, Integer userId, String detail, boolean success) {
		AuditLog log = new AuditLog();
		log.setAction(action);
		log.setUserId(userId);
		log.setDetail(truncate(detail, 2000));
		log.setSuccess(success);
		log.setCreatedAt(LocalDateTime.now());
		currentRequest().ifPresent(req -> {
			log.setIpAddress(clientIp(req));
			log.setUserAgent(truncate(req.getHeader("User-Agent"), 512));
		});
		auditLogRepository.save(log);
	}

	private static String truncate(String s, int max) {
		if (s == null) {
			return null;
		}
		return s.length() <= max ? s : s.substring(0, max);
	}

	private static Optional<HttpServletRequest> currentRequest() {
		var attrs = RequestContextHolder.getRequestAttributes();
		if (attrs instanceof ServletRequestAttributes sra) {
			return Optional.of(sra.getRequest());
		}
		return Optional.empty();
	}

	private static String clientIp(HttpServletRequest req) {
		String xff = req.getHeader("X-Forwarded-For");
		if (xff != null && !xff.isBlank()) {
			return truncate(xff.split(",")[0].trim(), 64);
		}
		String ip = req.getRemoteAddr();
		return truncate(ip, 64);
	}
}
