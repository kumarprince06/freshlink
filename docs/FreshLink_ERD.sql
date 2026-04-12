CREATE TABLE `users` (
  `id` int PRIMARY KEY,
  `name` varchar(255),
  `phone` varchar(255) UNIQUE,
  `email` varchar(255),
  `password` varchar(255),
  `status` varchar(255),
  `created_at` timestamp,
  `updated_at` timestamp
);

CREATE TABLE `roles` (
  `id` int PRIMARY KEY,
  `name` varchar(255),
  `description` varchar(255)
);

CREATE TABLE `permissions` (
  `id` int PRIMARY KEY,
  `name` varchar(255),
  `module` varchar(255),
  `action` varchar(255)
);

CREATE TABLE `role_permissions` (
  `role_id` int,
  `permission_id` int
);

CREATE TABLE `user_roles` (
  `user_id` int,
  `role_id` int
);

CREATE TABLE `categories` (
  `id` int PRIMARY KEY,
  `name` varchar(255),
  `parent_id` int
);

CREATE TABLE `products` (
  `id` int PRIMARY KEY,
  `name` varchar(255),
  `slug` varchar(255),
  `category_id` int,
  `description` text,
  `image_url` varchar(255),
  `is_active` boolean,
  `created_at` timestamp
);

CREATE TABLE `product_variants` (
  `id` int PRIMARY KEY,
  `product_id` int,
  `unit` varchar(255),
  `price` decimal,
  `discount_price` decimal
);

CREATE TABLE `warehouses` (
  `id` int PRIMARY KEY,
  `name` varchar(255),
  `location` varchar(255),
  `city` varchar(255),
  `capacity` int
);

CREATE TABLE `suppliers` (
  `id` int PRIMARY KEY,
  `name` varchar(255),
  `phone` varchar(255),
  `location` varchar(255),
  `rating` float,
  `status` varchar(255)
);

CREATE TABLE `inventory` (
  `id` int PRIMARY KEY,
  `product_variant_id` int,
  `supplier_id` int,
  `warehouse_id` int,
  `total_quantity` int,
  `reserved_quantity` int,
  `available_quantity` int,
  `updated_at` timestamp
);

CREATE TABLE `orders` (
  `id` int PRIMARY KEY,
  `order_number` varchar(255),
  `user_id` int,
  `total_amount` decimal,
  `discount_amount` decimal,
  `final_amount` decimal,
  `status` varchar(255),
  `payment_status` varchar(255),
  `address_id` int,
  `delivery_agent_id` int,
  `created_at` timestamp
);

CREATE TABLE `order_items` (
  `id` int PRIMARY KEY,
  `order_id` int,
  `product_variant_id` int,
  `quantity` int,
  `price` decimal
);

CREATE TABLE `order_status_history` (
  `id` int PRIMARY KEY,
  `order_id` int,
  `status` varchar(255),
  `timestamp` timestamp
);

CREATE TABLE `delivery_agents` (
  `id` int PRIMARY KEY,
  `user_id` int,
  `vehicle_type` varchar(255),
  `is_available` boolean,
  `current_lat` decimal,
  `current_lng` decimal
);

CREATE TABLE `deliveries` (
  `id` int PRIMARY KEY,
  `order_id` int,
  `agent_id` int,
  `status` varchar(255),
  `assigned_at` timestamp,
  `delivered_at` timestamp
);

CREATE TABLE `addresses` (
  `id` int PRIMARY KEY,
  `user_id` int,
  `line1` varchar(255),
  `line2` varchar(255),
  `city` varchar(255),
  `state` varchar(255),
  `pincode` varchar(255),
  `lat` decimal,
  `lng` decimal
);

CREATE TABLE `payments` (
  `id` int PRIMARY KEY,
  `order_id` int,
  `amount` decimal,
  `method` varchar(255),
  `status` varchar(255),
  `transaction_id` varchar(255),
  `created_at` timestamp
);

CREATE TABLE `carts` (
  `id` int PRIMARY KEY,
  `user_id` int
);

CREATE TABLE `cart_items` (
  `id` int PRIMARY KEY,
  `cart_id` int,
  `product_variant_id` int,
  `quantity` int
);

CREATE TABLE `notifications` (
  `id` int PRIMARY KEY,
  `user_id` int,
  `type` varchar(255),
  `message` text,
  `is_read` boolean,
  `created_at` timestamp
);

ALTER TABLE `user_roles` ADD FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

ALTER TABLE `user_roles` ADD FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`);

ALTER TABLE `role_permissions` ADD FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`);

ALTER TABLE `role_permissions` ADD FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`id`);

ALTER TABLE `products` ADD FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`);

ALTER TABLE `product_variants` ADD FOREIGN KEY (`product_id`) REFERENCES `products` (`id`);

ALTER TABLE `inventory` ADD FOREIGN KEY (`product_variant_id`) REFERENCES `product_variants` (`id`);

ALTER TABLE `inventory` ADD FOREIGN KEY (`supplier_id`) REFERENCES `suppliers` (`id`);

ALTER TABLE `inventory` ADD FOREIGN KEY (`warehouse_id`) REFERENCES `warehouses` (`id`);

ALTER TABLE `orders` ADD FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

ALTER TABLE `orders` ADD FOREIGN KEY (`address_id`) REFERENCES `addresses` (`id`);

ALTER TABLE `order_items` ADD FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`);

ALTER TABLE `order_items` ADD FOREIGN KEY (`product_variant_id`) REFERENCES `product_variants` (`id`);

ALTER TABLE `order_status_history` ADD FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`);

ALTER TABLE `delivery_agents` ADD FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

ALTER TABLE `deliveries` ADD FOREIGN KEY (`agent_id`) REFERENCES `delivery_agents` (`id`);

ALTER TABLE `deliveries` ADD FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`);

ALTER TABLE `payments` ADD FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`);

ALTER TABLE `carts` ADD FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

ALTER TABLE `cart_items` ADD FOREIGN KEY (`cart_id`) REFERENCES `carts` (`id`);

ALTER TABLE `cart_items` ADD FOREIGN KEY (`product_variant_id`) REFERENCES `product_variants` (`id`);

ALTER TABLE `addresses` ADD FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

ALTER TABLE `notifications` ADD FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);
