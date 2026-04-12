package com.freshlink.modules.product.dto;

import java.math.BigDecimal;

public record ProductVariantResponse(
		Integer id,
		String unit,
		BigDecimal price,
		BigDecimal discountPrice
) {
}
