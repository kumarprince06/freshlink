package com.freshlink;

import com.freshlink.config.JwtProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

/** Spring Boot entry point; binds {@link JwtProperties} from {@code application.properties}. */
@SpringBootApplication
@EnableConfigurationProperties(JwtProperties.class)
public class FreshlinkApplication {

	public static void main(String[] args) {
		SpringApplication.run(FreshlinkApplication.class, args);
	}

}