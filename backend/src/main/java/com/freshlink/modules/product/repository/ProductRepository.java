package com.freshlink.modules.product.repository;

import com.freshlink.modules.product.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Integer> {

	/** Explicit JPQL — derived {@code countByCategory_Id} can fail query generation on some Spring Data / MySQL setups. */
	@Query("SELECT COUNT(p) FROM Product p WHERE p.category.id = :categoryId")
	long countProductsInCategory(@Param("categoryId") Integer categoryId);

	@Query("SELECT p FROM Product p LEFT JOIN FETCH p.category ORDER BY p.name ASC")
	List<Product> findAllWithCategoryOrderedByName();
}
