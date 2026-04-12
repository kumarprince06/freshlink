package com.freshlink.modules.product.service;

import com.freshlink.common.exception.ApiException;
import com.freshlink.modules.inventory.repository.InventoryRepository;
import com.freshlink.modules.product.dto.AdminProductListItem;
import com.freshlink.modules.product.dto.ProductCreateRequest;
import com.freshlink.modules.product.dto.ProductResponse;
import com.freshlink.modules.product.dto.ProductVariantCreateRequest;
import com.freshlink.modules.product.dto.ProductVariantResponse;
import com.freshlink.modules.product.entity.Category;
import com.freshlink.modules.product.entity.Product;
import com.freshlink.modules.product.entity.ProductVariant;
import com.freshlink.modules.product.repository.CategoryRepository;
import com.freshlink.modules.product.repository.ProductRepository;
import com.freshlink.modules.product.repository.ProductVariantRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
public class ProductService {

	private static final Pattern NON_SLUG = Pattern.compile("[^a-z0-9]+");

	/** Below this available quantity, admin UI shows "Low Stock" (aligned with mock catalog). */
	private static final int LOW_STOCK_THRESHOLD = 10;

	private final ProductRepository productRepository;
	private final ProductVariantRepository productVariantRepository;
	private final CategoryRepository categoryRepository;
	private final InventoryRepository inventoryRepository;

	public ProductService(
			ProductRepository productRepository,
			ProductVariantRepository productVariantRepository,
			CategoryRepository categoryRepository,
			InventoryRepository inventoryRepository) {
		this.productRepository = productRepository;
		this.productVariantRepository = productVariantRepository;
		this.categoryRepository = categoryRepository;
		this.inventoryRepository = inventoryRepository;
	}

	@Transactional(readOnly = true)
	public List<AdminProductListItem> listProductsForAdmin() {
		List<Product> products = productRepository.findAllWithCategoryOrderedByName();
		if (products.isEmpty()) {
			return List.of();
		}
		List<Integer> ids = products.stream().map(Product::getId).toList();
		List<ProductVariant> variantRows = productVariantRepository.findByProduct_IdIn(ids);
		Map<Integer, List<ProductVariant>> byProductId = variantRows.stream()
				.collect(Collectors.groupingBy(v -> v.getProduct().getId()));

		List<AdminProductListItem> out = new ArrayList<>();
		for (Product p : products) {
			List<ProductVariant> pvs = byProductId.getOrDefault(p.getId(), List.of());
			BigDecimal minPrice = pvs.stream()
					.map(ProductVariant::getPrice)
					.filter(Objects::nonNull)
					.min(BigDecimal::compareTo)
					.orElse(BigDecimal.ZERO);
			int stock = (int) inventoryRepository.sumAvailableQuantityForProduct(p.getId());
			String status = deriveStockStatus(p.getIsActive(), stock);
			String category = p.getCategory() != null ? p.getCategory().getName() : "";
			String imageUrl = p.getImageUrl() != null ? p.getImageUrl() : "";
			out.add(new AdminProductListItem(
					p.getId(),
					p.getName(),
					category,
					minPrice,
					stock,
					status,
					imageUrl));
		}
		return out;
	}

	private static String deriveStockStatus(Boolean active, int stock) {
		if (Boolean.FALSE.equals(active)) {
			return "Inactive";
		}
		if (stock <= 0) {
			return "Out of Stock";
		}
		if (stock < LOW_STOCK_THRESHOLD) {
			return "Low Stock";
		}
		return "In Stock";
	}

	@Transactional
	public ProductResponse createProduct(ProductCreateRequest request) {
		Integer categoryId = null;
		String categoryName = null;

		Product product = new Product();
		product.setName(request.getName().trim());
		product.setSlug(slugOrGenerate(request.getSlug(), request.getName()));
		product.setDescription(blankToNull(request.getDescription()));
		product.setImageUrl(blankToNull(request.getImageUrl()));
		product.setIsActive(Boolean.TRUE.equals(request.getIsActive()));
		product.setCreatedAt(LocalDateTime.now());

		if (request.getCategoryId() != null) {
			Category category = categoryRepository.findById(request.getCategoryId())
					.orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Category not found."));
			product.setCategory(category);
			categoryId = category.getId();
			categoryName = category.getName();
		}

		try {
			Product saved = productRepository.save(product);
			List<ProductVariantResponse> variantRows = new ArrayList<>();
			for (ProductVariantCreateRequest v : request.getVariants()) {
				ProductVariant pv = new ProductVariant();
				pv.setProduct(saved);
				pv.setUnit(v.getUnit().trim());
				pv.setPrice(v.getPrice());
				pv.setDiscountPrice(v.getDiscountPrice());
				ProductVariant persisted = productVariantRepository.save(pv);
				variantRows.add(new ProductVariantResponse(
						persisted.getId(),
						persisted.getUnit(),
						persisted.getPrice(),
						persisted.getDiscountPrice()));
			}

			return toResponse(saved, variantRows, categoryId, categoryName);
		} catch (DataIntegrityViolationException e) {
			throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY,
					"Could not save product (duplicate value or invalid reference). Check slug and category.");
		}
	}

	private static ProductResponse toResponse(
			Product product,
			List<ProductVariantResponse> variants,
			Integer categoryId,
			String categoryName) {
		return new ProductResponse(
				product.getId(),
				product.getName(),
				product.getSlug(),
				categoryId,
				categoryName,
				product.getDescription(),
				product.getImageUrl(),
				product.getIsActive(),
				product.getCreatedAt(),
				variants);
	}

	private static String blankToNull(String s) {
		if (s == null || s.isBlank()) {
			return null;
		}
		return s.trim();
	}

	static String slugOrGenerate(String slugInput, String name) {
		String raw = (slugInput != null && !slugInput.isBlank()) ? slugInput.trim() : name.trim();
		String lower = raw.toLowerCase(Locale.ROOT);
		String dashed = NON_SLUG.matcher(lower).replaceAll("-");
		dashed = dashed.replaceAll("^-+", "").replaceAll("-+$", "");
		return dashed.isEmpty() ? "product" : dashed;
	}
}
