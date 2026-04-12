package com.freshlink.modules.order.entity;

import com.freshlink.modules.auth.entity.User;
import com.freshlink.modules.delivery.entity.Delivery;
import com.freshlink.modules.delivery.entity.DeliveryAgent;
import com.freshlink.modules.payment.entity.Payment;
import com.freshlink.modules.user.entity.Address;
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
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "orders")
@Getter
@Setter
@NoArgsConstructor
public class Order {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "order_number", nullable = false)
	private String orderNumber;

	@ManyToOne(optional = false)
	@JoinColumn(name = "user_id")
	private User user;

	@Column(name = "total_amount", precision = 19, scale = 4)
	private BigDecimal totalAmount;

	@Column(name = "discount_amount", precision = 19, scale = 4)
	private BigDecimal discountAmount;

	@Column(name = "final_amount", precision = 19, scale = 4)
	private BigDecimal finalAmount;

	private String status;

	@Column(name = "payment_status")
	private String paymentStatus;

	@ManyToOne(optional = false)
	@JoinColumn(name = "address_id")
	private Address address;

	@ManyToOne
	@JoinColumn(name = "delivery_agent_id")
	private DeliveryAgent deliveryAgent;

	@Column(name = "created_at")
	private LocalDateTime createdAt;

	@OneToMany(mappedBy = "order")
	private Set<OrderItem> orderItems = new HashSet<>();

	@OneToMany(mappedBy = "order")
	private Set<OrderStatusHistory> statusHistory = new HashSet<>();

	@OneToMany(mappedBy = "order")
	private Set<Payment> payments = new HashSet<>();

	@OneToMany(mappedBy = "order")
	private Set<Delivery> deliveries = new HashSet<>();
}
