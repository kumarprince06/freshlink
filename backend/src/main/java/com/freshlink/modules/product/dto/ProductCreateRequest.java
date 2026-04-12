package com.freshlink.modules.product.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

/**
 * Payload for creating a {@code products} row plus nested {@code product_variants}.
 * Mirrors {@link com.freshlink.modules.product.entity.Product} and {@link com.freshlink.modules.product.entity.ProductVariant}.
 */
public class ProductCreateRequest {

	@NotBlank(message = "Product name is required")
	@Size(max = 255, message = "Name must be at most 255 characters")
	private String name;

	/** Optional; if blank, derived from {@code name}. */
	private String slug;

	private Integer categoryId;

	private String description;

	private String imageUrl;

	@NotNull(message = "isActive is required")
	private Boolean isActive;

	@NotEmpty(message = "At least one product variant is required")
	@Valid
	private List<ProductVariantCreateRequest> variants;

	public String getName() {
		return name;
	}

	public void setName(String name) {
		this.name = name;
	}

	public String getSlug() {
		return slug;
	}

	public void setSlug(String slug) {
		this.slug = slug;
	}

	public Integer getCategoryId() {
		return categoryId;
	}

	public void setCategoryId(Integer categoryId) {
		this.categoryId = categoryId;
	}

	public String getDescription() {
		return description;
	}

	public void setDescription(String description) {
		this.description = description;
	}

	public String getImageUrl() {
		return imageUrl;
	}

	public void setImageUrl(String imageUrl) {
		this.imageUrl = imageUrl;
	}

	public Boolean getIsActive() {
		return isActive;
	}

	public void setIsActive(Boolean active) {
		isActive = active;
	}

	public List<ProductVariantCreateRequest> getVariants() {
		return variants;
	}

	public void setVariants(List<ProductVariantCreateRequest> variants) {
		this.variants = variants;
	}
}
