package com.freshlink.modules.product.controller;

import com.freshlink.common.response.ApiResponse;
import com.freshlink.config.OpenApiConfig;
import com.freshlink.modules.product.dto.CategoryResponse;
import com.freshlink.modules.product.service.CategoryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Read-only catalog taxonomy for authenticated clients (e.g. admin product form).
 */
@RestController
@RequestMapping("/api/v1/categories")
@Tag(name = "Categories", description = "Product categories")
@SecurityRequirement(name = OpenApiConfig.SECURITY_SCHEME_BEARER_JWT)
public class CategoryController {

	private final CategoryService categoryService;

	public CategoryController(CategoryService categoryService) {
		this.categoryService = categoryService;
	}

	@GetMapping
	@Operation(summary = "List categories")
	public ApiResponse<List<CategoryResponse>> list() {
		return ApiResponse.ok(categoryService.listCategories());
	}
}
