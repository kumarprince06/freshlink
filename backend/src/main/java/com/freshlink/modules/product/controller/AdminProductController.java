package com.freshlink.modules.product.controller;

import com.freshlink.common.response.ApiResponse;
import com.freshlink.config.OpenApiConfig;
import com.freshlink.modules.product.dto.AdminProductListItem;
import com.freshlink.modules.product.dto.ProductCreateRequest;
import com.freshlink.modules.product.dto.ProductResponse;
import com.freshlink.modules.product.service.ProductService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Admin catalog: list and create {@code products} (+ variants). Paths are explicit per method so GET/POST both bind reliably.
 */
@RestController
@RequestMapping("/api/v1/admin")
@Validated
@Tag(name = "Admin — Products", description = "List and create catalog items (admin role)")
@SecurityRequirement(name = OpenApiConfig.SECURITY_SCHEME_BEARER_JWT)
public class AdminProductController {

	private final ProductService productService;

	public AdminProductController(ProductService productService) {
		this.productService = productService;
	}

	@GetMapping("/products")
	@PreAuthorize("hasRole('ADMIN')")
	@Operation(summary = "List products for admin catalog table")
	public ApiResponse<List<AdminProductListItem>> list() {
		return ApiResponse.ok(productService.listProductsForAdmin());
	}

	@PostMapping("/products")
	@PreAuthorize("hasRole('ADMIN')")
	@ResponseStatus(HttpStatus.CREATED)
	@Operation(summary = "Create product with variants")
	public ApiResponse<ProductResponse> create(@Valid @RequestBody ProductCreateRequest request) {
		return ApiResponse.ok(productService.createProduct(request));
	}
}
