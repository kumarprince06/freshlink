package com.freshlink.config;

import com.freshlink.modules.product.entity.Category;
import com.freshlink.modules.product.repository.CategoryRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Ensures baseline {@code categories} exist for {@code products.category_id} (aligned with storefront mock taxonomy).
 */
@Component
@Order(2)
public class CategoryCatalogSeeder implements CommandLineRunner {

	private static final String[] NAMES = {
			"Vegetables",
			"Fruits",
			"Fish",
			"Meat",
	};

	private final CategoryRepository categoryRepository;

	public CategoryCatalogSeeder(CategoryRepository categoryRepository) {
		this.categoryRepository = categoryRepository;
	}

	@Override
	@Transactional
	public void run(String... args) {
		for (String name : NAMES) {
			categoryRepository.findByName(name).orElseGet(() -> {
				Category c = new Category();
				c.setName(name);
				return categoryRepository.save(c);
			});
		}
	}
}
