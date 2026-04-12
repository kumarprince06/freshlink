package com.freshlink.modules.product.controller;

import com.freshlink.common.response.ApiResponse;
import com.freshlink.config.OpenApiConfig;
import com.freshlink.modules.product.dto.CategoryCreateRequest;
import com.freshlink.modules.product.dto.CategoryResponse;
import com.freshlink.modules.product.dto.CategoryUpdateRequest;
import com.freshlink.modules.product.service.CategoryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * Admin CRUD for {@code categories} (list for all authenticated users is {@link CategoryController}).
 */
@RestController
@RequestMapping("/api/v1/admin/categories")
@Validated
@Tag(name = "Admin — Categories", description = "Create, update, delete categories")
@SecurityRequirement(name = OpenApiConfig.SECURITY_SCHEME_BEARER_JWT)
public class AdminCategoryController {

	private final CategoryService categoryService;

	public AdminCategoryController(CategoryService categoryService) {
		this.categoryService = categoryService;
	}

	@PostMapping
	@PreAuthorize("hasRole('ADMIN')")
	@ResponseStatus(HttpStatus.CREATED)
	@Operation(summary = "Create category")
	public ApiResponse<CategoryResponse> create(@Valid @RequestBody CategoryCreateRequest request) {
		return ApiResponse.ok(categoryService.create(request.getName()));
	}

	@PutMapping("/{id}")
	@PreAuthorize("hasRole('ADMIN')")
	@Operation(summary = "Update category")
	public ApiResponse<CategoryResponse> update(
			@PathVariable Integer id,
			@Valid @RequestBody CategoryUpdateRequest request) {
		return ApiResponse.ok(categoryService.update(id, request.getName()));
	}

	@DeleteMapping("/{id}")
	@PreAuthorize("hasRole('ADMIN')")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	@Operation(summary = "Delete category")
	public void delete(@PathVariable Integer id) {
		categoryService.delete(id);
	}
}
