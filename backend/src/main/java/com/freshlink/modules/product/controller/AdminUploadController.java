package com.freshlink.modules.product.controller;

import com.freshlink.common.response.ApiResponse;
import com.freshlink.config.OpenApiConfig;
import com.freshlink.modules.product.dto.UploadResponse;
import com.freshlink.modules.product.service.ProductImageStorageService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

/**
 * Stores product images on disk and returns a public path for {@code products.image_url}.
 */
@RestController
@RequestMapping("/api/v1/admin/uploads")
@Validated
@Tag(name = "Admin — Uploads", description = "Product image uploads (admin role)")
@SecurityRequirement(name = OpenApiConfig.SECURITY_SCHEME_BEARER_JWT)
public class AdminUploadController {

	private final ProductImageStorageService productImageStorageService;

	public AdminUploadController(ProductImageStorageService productImageStorageService) {
		this.productImageStorageService = productImageStorageService;
	}

	@PostMapping(value = "/product-image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	@PreAuthorize("hasRole('ADMIN')")
	@Operation(summary = "Upload a product image")
	public ApiResponse<UploadResponse> uploadProductImage(@RequestPart("file") MultipartFile file) {
		String path = productImageStorageService.store(file);
		return ApiResponse.ok(new UploadResponse(path));
	}
}
