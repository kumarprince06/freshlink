package com.freshlink.modules.product.dto;

import java.time.LocalDateTime;
import java.util.List;

public record ProductResponse(
		Integer id,
		String name,
		String slug,
		Integer categoryId,
		String categoryName,
		String description,
		String imageUrl,
		Boolean isActive,
		LocalDateTime createdAt,
		List<ProductVariantResponse> variants
) {
}
