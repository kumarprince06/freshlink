CREATE TABLE "users" (
  "id" int PRIMARY KEY,
  "name" varchar,
  "phone" varchar UNIQUE,
  "email" varchar,
  "password" varchar,
  "status" varchar,
  "created_at" timestamp,
  "updated_at" timestamp
);

CREATE TABLE "roles" (
  "id" int PRIMARY KEY,
  "name" varchar,
  "description" varchar
);

CREATE TABLE "permissions" (
  "id" int PRIMARY KEY,
  "name" varchar,
  "module" varchar,
  "action" varchar
);

CREATE TABLE "role_permissions" (
  "role_id" int,
  "permission_id" int
);

CREATE TABLE "user_roles" (
  "user_id" int,
  "role_id" int
);

CREATE TABLE "categories" (
  "id" int PRIMARY KEY,
  "name" varchar,
  "parent_id" int
);

CREATE TABLE "products" (
  "id" int PRIMARY KEY,
  "name" varchar,
  "slug" varchar,
  "category_id" int,
  "description" text,
  "image_url" varchar,
  "is_active" boolean,
  "created_at" timestamp
);

CREATE TABLE "product_variants" (
  "id" int PRIMARY KEY,
  "product_id" int,
  "unit" varchar,
  "price" decimal,
  "discount_price" decimal
);

CREATE TABLE "warehouses" (
  "id" int PRIMARY KEY,
  "name" varchar,
  "location" varchar,
  "city" varchar,
  "capacity" int
);

CREATE TABLE "suppliers" (
  "id" int PRIMARY KEY,
  "name" varchar,
  "phone" varchar,
  "location" varchar,
  "rating" float,
  "status" varchar
);

CREATE TABLE "inventory" (
  "id" int PRIMARY KEY,
  "product_variant_id" int,
  "supplier_id" int,
  "warehouse_id" int,
  "total_quantity" int,
  "reserved_quantity" int,
  "available_quantity" int,
  "updated_at" timestamp
);

CREATE TABLE "orders" (
  "id" int PRIMARY KEY,
  "order_number" varchar,
  "user_id" int,
  "total_amount" decimal,
  "discount_amount" decimal,
  "final_amount" decimal,
  "status" varchar,
  "payment_status" varchar,
  "address_id" int,
  "delivery_agent_id" int,
  "created_at" timestamp
);

CREATE TABLE "order_items" (
  "id" int PRIMARY KEY,
  "order_id" int,
  "product_variant_id" int,
  "quantity" int,
  "price" decimal
);

CREATE TABLE "order_status_history" (
  "id" int PRIMARY KEY,
  "order_id" int,
  "status" varchar,
  "timestamp" timestamp
);

CREATE TABLE "delivery_agents" (
  "id" int PRIMARY KEY,
  "user_id" int,
  "vehicle_type" varchar,
  "is_available" boolean,
  "current_lat" decimal,
  "current_lng" decimal
);

CREATE TABLE "deliveries" (
  "id" int PRIMARY KEY,
  "order_id" int,
  "agent_id" int,
  "status" varchar,
  "assigned_at" timestamp,
  "delivered_at" timestamp
);

CREATE TABLE "addresses" (
  "id" int PRIMARY KEY,
  "user_id" int,
  "line1" varchar,
  "line2" varchar,
  "city" varchar,
  "state" varchar,
  "pincode" varchar,
  "lat" decimal,
  "lng" decimal
);

CREATE TABLE "payments" (
  "id" int PRIMARY KEY,
  "order_id" int,
  "amount" decimal,
  "method" varchar,
  "status" varchar,
  "transaction_id" varchar,
  "created_at" timestamp
);

CREATE TABLE "carts" (
  "id" int PRIMARY KEY,
  "user_id" int
);

CREATE TABLE "cart_items" (
  "id" int PRIMARY KEY,
  "cart_id" int,
  "product_variant_id" int,
  "quantity" int
);

CREATE TABLE "notifications" (
  "id" int PRIMARY KEY,
  "user_id" int,
  "type" varchar,
  "message" text,
  "is_read" boolean,
  "created_at" timestamp
);

ALTER TABLE "user_roles" ADD FOREIGN KEY ("user_id") REFERENCES "users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "user_roles" ADD FOREIGN KEY ("role_id") REFERENCES "roles" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "role_permissions" ADD FOREIGN KEY ("role_id") REFERENCES "roles" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "role_permissions" ADD FOREIGN KEY ("permission_id") REFERENCES "permissions" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "products" ADD FOREIGN KEY ("category_id") REFERENCES "categories" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "product_variants" ADD FOREIGN KEY ("product_id") REFERENCES "products" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "inventory" ADD FOREIGN KEY ("product_variant_id") REFERENCES "product_variants" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "inventory" ADD FOREIGN KEY ("supplier_id") REFERENCES "suppliers" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "inventory" ADD FOREIGN KEY ("warehouse_id") REFERENCES "warehouses" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "orders" ADD FOREIGN KEY ("user_id") REFERENCES "users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "orders" ADD FOREIGN KEY ("address_id") REFERENCES "addresses" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "order_items" ADD FOREIGN KEY ("order_id") REFERENCES "orders" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "order_items" ADD FOREIGN KEY ("product_variant_id") REFERENCES "product_variants" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "order_status_history" ADD FOREIGN KEY ("order_id") REFERENCES "orders" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "delivery_agents" ADD FOREIGN KEY ("user_id") REFERENCES "users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "deliveries" ADD FOREIGN KEY ("agent_id") REFERENCES "delivery_agents" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "deliveries" ADD FOREIGN KEY ("order_id") REFERENCES "orders" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "payments" ADD FOREIGN KEY ("order_id") REFERENCES "orders" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "carts" ADD FOREIGN KEY ("user_id") REFERENCES "users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "cart_items" ADD FOREIGN KEY ("cart_id") REFERENCES "carts" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "cart_items" ADD FOREIGN KEY ("product_variant_id") REFERENCES "product_variants" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "addresses" ADD FOREIGN KEY ("user_id") REFERENCES "users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "notifications" ADD FOREIGN KEY ("user_id") REFERENCES "users" ("id") DEFERRABLE INITIALLY IMMEDIATE;
