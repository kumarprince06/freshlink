package com.freshlink.modules.product.entity;

import com.freshlink.modules.inventory.entity.Inventory;
import com.freshlink.modules.order.entity.CartItem;
import com.freshlink.modules.order.entity.OrderItem;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "product_variants")
@Getter
@Setter
@NoArgsConstructor
public class ProductVariant {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@ManyToOne(optional = false)
	@JoinColumn(name = "product_id")
	private Product product;

	private String unit;

	@Column(precision = 19, scale = 4)
	private BigDecimal price;

	@Column(name = "discount_price", precision = 19, scale = 4)
	private BigDecimal discountPrice;

	@OneToMany(mappedBy = "productVariant")
	private Set<Inventory> inventories = new HashSet<>();

	@OneToMany(mappedBy = "productVariant")
	private Set<OrderItem> orderItems = new HashSet<>();

	@OneToMany(mappedBy = "productVariant")
	private Set<CartItem> cartItems = new HashSet<>();
}
