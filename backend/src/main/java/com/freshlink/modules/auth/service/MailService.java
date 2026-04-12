package com.freshlink.modules.auth.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

/**
 * Sends plain-text email (OTP, notifications). When {@code app.mail.enabled=false} or SMTP is not configured,
 * messages are logged instead so local development stays fast and does not require a mail server.
 */
@Service
public class MailService {

	private static final Logger log = LoggerFactory.getLogger(MailService.class);

	private final JavaMailSender mailSender;

	@Value("${app.mail.enabled:false}")
	private boolean mailEnabled;

	@Value("${spring.mail.username:no-reply@freshlink.local}")
	private String fromAddress;

	public MailService(@Autowired(required = false) JavaMailSender mailSender) {
		this.mailSender = mailSender;
	}

	/**
	 * Sends a simple text email, or logs the content when mail is disabled or the sender bean is absent.
	 */
	public void sendPlainText(String toEmail, String subject, String body) {
		if (!mailEnabled || mailSender == null) {
			log.info("[Mail disabled or not configured] To: {} | Subject: {}\n{}", toEmail, subject, body);
			return;
		}
		SimpleMailMessage message = new SimpleMailMessage();
		message.setFrom(fromAddress);
		message.setTo(toEmail);
		message.setSubject(subject);
		message.setText(body);
		try {
			mailSender.send(message);
		} catch (MailException ex) {
			log.error("SMTP send failed for {}: {}", toEmail, ex.getMessage());
			log.warn(
					"[Mail delivery failed — OTP logged for dev] To: {} | Subject: {}\n{}",
					toEmail,
					subject,
					body);
		}
	}
}
