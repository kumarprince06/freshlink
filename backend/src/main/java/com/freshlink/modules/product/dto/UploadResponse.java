package com.freshlink.modules.product.dto;

/**
 * Public path stored in {@code products.image_url} (e.g. {@code /uploads/products/uuid.jpg}).
 */
public record UploadResponse(String path) {
}
