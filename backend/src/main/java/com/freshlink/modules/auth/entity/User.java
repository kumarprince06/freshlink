package com.freshlink.modules.auth.entity;

import com.freshlink.modules.delivery.entity.DeliveryAgent;
import com.freshlink.modules.order.entity.Cart;
import com.freshlink.modules.order.entity.Order;
import com.freshlink.modules.user.entity.Address;
import com.freshlink.modules.user.entity.Notification;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import org.hibernate.annotations.BatchSize;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

/**
 * Application user account: credentials, profile fields, and associations to roles and domain entities.
 */
@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
public class User {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(nullable = false)
	private String name;

	@Column(unique = true)
	private String phone;

	@Column(unique = true)
	private String email;

	private String password;

	private String status;

	@Column(name = "created_at")
	private LocalDateTime createdAt;

	@Column(name = "updated_at")
	private LocalDateTime updatedAt;

	@ManyToMany
	@JoinTable(
			name = "user_roles",
			joinColumns = @JoinColumn(name = "user_id"),
			inverseJoinColumns = @JoinColumn(name = "role_id"))
	@BatchSize(size = 16)
	private Set<Role> roles = new HashSet<>();

	@OneToMany(mappedBy = "user")
	private Set<Address> addresses = new HashSet<>();

	@OneToMany(mappedBy = "user")
	private Set<Order> orders = new HashSet<>();

	@OneToMany(mappedBy = "user")
	private Set<Notification> notifications = new HashSet<>();

	@OneToMany(mappedBy = "user")
	private Set<Cart> carts = new HashSet<>();

	@OneToMany(mappedBy = "user")
	private Set<DeliveryAgent> deliveryAgents = new HashSet<>();
}
