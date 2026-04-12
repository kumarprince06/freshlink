package com.freshlink.modules.inventory.repository;

import com.freshlink.modules.inventory.entity.Inventory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface InventoryRepository extends JpaRepository<Inventory, Integer> {

	@Query("SELECT COALESCE(SUM(i.availableQuantity), 0) FROM Inventory i WHERE i.productVariant.product.id = :productId")
	long sumAvailableQuantityForProduct(@Param("productId") Integer productId);
}
