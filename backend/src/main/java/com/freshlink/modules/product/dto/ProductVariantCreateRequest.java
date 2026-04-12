package com.freshlink.modules.product.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

/**
 * Body fragment for a row in {@code product_variants}: {@code unit}, {@code price}, optional {@code discount_price}.
 */
public class ProductVariantCreateRequest {

	@NotBlank(message = "Variant unit is required")
	private String unit;

	@NotNull(message = "Variant price is required")
	@DecimalMin(value = "0.0", inclusive = true, message = "Price must be zero or positive")
	private BigDecimal price;

	private BigDecimal discountPrice;

	public String getUnit() {
		return unit;
	}

	public void setUnit(String unit) {
		this.unit = unit;
	}

	public BigDecimal getPrice() {
		return price;
	}

	public void setPrice(BigDecimal price) {
		this.price = price;
	}

	public BigDecimal getDiscountPrice() {
		return discountPrice;
	}

	public void setDiscountPrice(BigDecimal discountPrice) {
		this.discountPrice = discountPrice;
	}
}
