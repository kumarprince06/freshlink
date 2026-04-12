package com.freshlink.modules.product.dto;

import java.math.BigDecimal;

/**
 * Admin catalog table row: aggregates variants (min price) and inventory (total available stock).
 */
public record AdminProductListItem(
		Integer id,
		String name,
		String category,
		BigDecimal minPrice,
		int stock,
		String status,
		String imageUrl
) {
}
