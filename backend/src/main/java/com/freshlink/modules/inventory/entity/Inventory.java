package com.freshlink.modules.inventory.entity;

import com.freshlink.modules.product.entity.ProductVariant;
import com.freshlink.modules.supplier.entity.Supplier;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "inventory")
@Getter
@Setter
@NoArgsConstructor
public class Inventory {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@ManyToOne(optional = false)
	@JoinColumn(name = "product_variant_id")
	private ProductVariant productVariant;

	@ManyToOne(optional = false)
	@JoinColumn(name = "supplier_id")
	private Supplier supplier;

	@ManyToOne(optional = false)
	@JoinColumn(name = "warehouse_id")
	private Warehouse warehouse;

	@Column(name = "total_quantity")
	private Integer totalQuantity;

	@Column(name = "reserved_quantity")
	private Integer reservedQuantity;

	@Column(name = "available_quantity")
	private Integer availableQuantity;

	@Column(name = "updated_at")
	private LocalDateTime updatedAt;
}
