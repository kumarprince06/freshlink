package com.freshlink.modules.product.service;

import com.freshlink.common.exception.ApiException;
import com.freshlink.modules.product.dto.CategoryResponse;
import com.freshlink.modules.product.entity.Category;
import com.freshlink.modules.product.repository.CategoryRepository;
import com.freshlink.modules.product.repository.ProductRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CategoryService {

	private final CategoryRepository categoryRepository;
	private final ProductRepository productRepository;

	public CategoryService(CategoryRepository categoryRepository, ProductRepository productRepository) {
		this.categoryRepository = categoryRepository;
		this.productRepository = productRepository;
	}

	@Transactional(readOnly = true)
	public List<CategoryResponse> listCategories() {
		return categoryRepository.findAllOrderedByName().stream()
				.map(c -> new CategoryResponse(c.getId(), c.getName()))
				.toList();
	}

	@Transactional
	public CategoryResponse create(String name) {
		String n = name.trim();
		if (n.isEmpty()) {
			throw new ApiException(HttpStatus.BAD_REQUEST, "Name is required.");
		}
		if (categoryRepository.findByNameIgnoreCaseMatch(n).isPresent()) {
			throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "A category with this name already exists.");
		}
		Category c = new Category();
		c.setName(n);
		try {
			Category saved = categoryRepository.save(c);
			return new CategoryResponse(saved.getId(), saved.getName());
		} catch (DataIntegrityViolationException e) {
			throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "A category with this name already exists.");
		}
	}

	@Transactional
	public CategoryResponse update(Integer id, String name) {
		String n = name.trim();
		if (n.isEmpty()) {
			throw new ApiException(HttpStatus.BAD_REQUEST, "Name is required.");
		}
		Category c = categoryRepository.findById(id)
				.orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Category not found."));
		if (categoryRepository.countOtherWithSameNameIgnoreCase(n, id) > 0) {
			throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "A category with this name already exists.");
		}
		c.setName(n);
		return new CategoryResponse(c.getId(), c.getName());
	}

	@Transactional
	public void delete(Integer id) {
		Category c = categoryRepository.findById(id)
				.orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Category not found."));
		if (productRepository.countProductsInCategory(id) > 0) {
			throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY,
					"Cannot delete: one or more products use this category. Reassign or remove those products first.");
		}
		categoryRepository.delete(c);
	}
}
