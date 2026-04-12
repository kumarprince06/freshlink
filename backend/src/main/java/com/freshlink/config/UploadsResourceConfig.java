package com.freshlink.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Path;
import java.nio.file.Paths;

/**
 * Serves uploaded files under {@code /uploads/**} from {@code app.uploads.directory} on disk.
 */
@Configuration
public class UploadsResourceConfig implements WebMvcConfigurer {

	@Value("${app.uploads.directory:uploads}")
	private String uploadsDirectory;

	@Override
	public void addResourceHandlers(ResourceHandlerRegistry registry) {
		Path root = Paths.get(uploadsDirectory).toAbsolutePath().normalize();
		String location = root.toUri().toString();
		if (!location.endsWith("/")) {
			location = location + "/";
		}
		registry.addResourceHandler("/uploads/**").addResourceLocations(location);
	}
}
