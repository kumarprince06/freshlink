package com.freshlink.modules.delivery.entity;

import com.freshlink.modules.auth.entity.User;
import com.freshlink.modules.order.entity.Order;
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
@Table(name = "delivery_agents")
@Getter
@Setter
@NoArgsConstructor
public class DeliveryAgent {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@ManyToOne(optional = false)
	@JoinColumn(name = "user_id")
	private User user;

	@Column(name = "vehicle_type")
	private String vehicleType;

	@Column(name = "is_available")
	private Boolean isAvailable;

	@Column(name = "current_lat", precision = 10, scale = 7)
	private BigDecimal currentLat;

	@Column(name = "current_lng", precision = 10, scale = 7)
	private BigDecimal currentLng;

	@OneToMany(mappedBy = "deliveryAgent")
	private Set<Order> orders = new HashSet<>();

	@OneToMany(mappedBy = "agent")
	private Set<Delivery> deliveries = new HashSet<>();
}
