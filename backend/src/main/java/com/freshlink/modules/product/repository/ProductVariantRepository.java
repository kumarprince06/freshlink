package com.freshlink.modules.product.repository;

import com.freshlink.modules.product.entity.ProductVariant;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;

public interface ProductVariantRepository extends JpaRepository<ProductVariant, Integer> {

	List<ProductVariant> findByProduct_IdIn(Collection<Integer> productIds);
}
