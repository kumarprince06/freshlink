package com.freshlink.modules.product.repository;

import com.freshlink.modules.product.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface CategoryRepository extends JpaRepository<Category, Integer> {

	Optional<Category> findByName(String name);

	/** Explicit JPQL — derived {@code findByNameIgnoreCase} has caused runtime failures on some MySQL/Hibernate pairs. */
	@Query("SELECT c FROM Category c WHERE LOWER(c.name) = LOWER(:name)")
	Optional<Category> findByNameIgnoreCaseMatch(@Param("name") String name);

	@Query("SELECT COUNT(c) FROM Category c WHERE LOWER(c.name) = LOWER(:name) AND c.id <> :id")
	long countOtherWithSameNameIgnoreCase(@Param("name") String name, @Param("id") Integer id);

	/** Load entities and map to DTO in service — avoids {@code SELECT new} + record issues on some MySQL/Hibernate builds. */
	@Query("SELECT c FROM Category c ORDER BY LOWER(c.name)")
	List<Category> findAllOrderedByName();
}
