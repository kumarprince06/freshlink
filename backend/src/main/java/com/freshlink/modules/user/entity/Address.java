package com.freshlink.modules.user.entity;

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
@Table(name = "addresses")
@Getter
@Setter
@NoArgsConstructor
public class Address {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@ManyToOne(optional = false)
	@JoinColumn(name = "user_id")
	private User user;

	private String line1;

	private String line2;

	private String city;

	private String state;

	private String pincode;

	@Column(precision = 10, scale = 7)
	private BigDecimal lat;

	@Column(precision = 10, scale = 7)
	private BigDecimal lng;

	@OneToMany(mappedBy = "address")
	private Set<Order> orders = new HashSet<>();
}
