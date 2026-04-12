package com.freshlink.modules.product.service;

import com.freshlink.common.exception.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Service
public class ProductImageStorageService {

	private static final Set<String> ALLOWED_TYPES = Set.of(
			"image/jpeg",
			"image/png",
			"image/gif",
			"image/webp");

	@Value("${app.uploads.directory:uploads}")
	private String uploadsDirectory;

	public String store(MultipartFile file) {
		if (file == null || file.isEmpty()) {
			throw new ApiException(HttpStatus.BAD_REQUEST, "Image file is required.");
		}
		String contentType = file.getContentType();
		if (contentType == null || !ALLOWED_TYPES.contains(contentType.toLowerCase(Locale.ROOT))) {
			throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY,
					"Only JPEG, PNG, GIF, or WebP images are allowed.");
		}

		String ext = extensionFor(contentType, file.getOriginalFilename());
		String filename = UUID.randomUUID() + ext;

		Path dir = Paths.get(uploadsDirectory).toAbsolutePath().normalize().resolve("products");
		try {
			Files.createDirectories(dir);
			Path target = dir.resolve(filename);
			file.transferTo(target);
		} catch (IOException e) {
			throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Could not save image file.");
		}

		return "/uploads/products/" + filename;
	}

	private static String extensionFor(String contentType, String originalName) {
		return switch (contentType.toLowerCase(Locale.ROOT)) {
			case "image/jpeg" -> ".jpg";
			case "image/png" -> ".png";
			case "image/gif" -> ".gif";
			case "image/webp" -> ".webp";
			default -> safeExtFromFilename(originalName);
		};
	}

	private static String safeExtFromFilename(String originalName) {
		if (originalName == null || !originalName.contains(".")) {
			return ".bin";
		}
		String ext = originalName.substring(originalName.lastIndexOf('.')).toLowerCase(Locale.ROOT);
		if (ext.length() > 8 || !ext.matches("\\.[a-z0-9]+")) {
			return ".bin";
		}
		return ext;
	}
}
