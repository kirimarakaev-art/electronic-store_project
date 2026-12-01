CREATE TABLE category (
    category_id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    parent_id integer REFERENCES category(category_id) ON DELETE RESTRICT,
    name varchar(100) NOT NULL,
    CHECK (parent_id IS NULL OR parent_id <> category_id)
);

CREATE TABLE product (
    product_id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    category_id integer NOT NULL
        REFERENCES category(category_id) ON DELETE RESTRICT,
    name varchar(150) NOT NULL,
    manufacturer varchar(100) NOT NULL,
    specifications text,
    current_price numeric(12,2) NOT NULL CHECK (current_price >= 0),
    stock_qty integer NOT NULL DEFAULT 0 CHECK (stock_qty >= 0)
);

CREATE TABLE customer (
    customer_id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    full_name varchar(150) NOT NULL,
    email varchar(254) NOT NULL UNIQUE
);

CREATE TABLE shop_order (
    order_id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    customer_id integer NOT NULL
        REFERENCES customer(customer_id) ON DELETE RESTRICT,
    placed_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status varchar(20) NOT NULL DEFAULT 'new'
        CHECK (status IN ('new', 'paid', 'shipped', 'completed', 'cancelled')),
    payment_method varchar(20) NOT NULL
        CHECK (payment_method IN ('online', 'on_receipt'))
);

CREATE TABLE order_item (
    order_id integer NOT NULL
        REFERENCES shop_order(order_id) ON DELETE RESTRICT,
    product_id integer NOT NULL
        REFERENCES product(product_id) ON DELETE RESTRICT,
    quantity integer NOT NULL CHECK (quantity > 0),
    unit_price numeric(12,2) NOT NULL CHECK (unit_price >= 0),
    PRIMARY KEY (order_id, product_id)
);

CREATE TABLE payment (
    order_id integer PRIMARY KEY
        REFERENCES shop_order(order_id) ON DELETE RESTRICT,
    paid_at timestamptz NOT NULL,
    amount numeric(12,2) NOT NULL CHECK (amount >= 0)
);

CREATE TABLE delivery (
    order_id integer PRIMARY KEY
        REFERENCES shop_order(order_id) ON DELETE RESTRICT,
    delivery_method varchar(20) NOT NULL
        CHECK (delivery_method IN ('courier', 'pickup')),
    address varchar(256),
    pickup_point varchar(150),
    tracking_number varchar(64),
    dispatched_at timestamptz,
    received_at timestamptz,
    CHECK (
        (delivery_method = 'courier' AND address IS NOT NULL
            AND pickup_point IS NULL)
        OR
        (delivery_method = 'pickup' AND pickup_point IS NOT NULL
            AND address IS NULL)
    ),
    CHECK (received_at IS NULL OR
        (dispatched_at IS NOT NULL AND received_at >= dispatched_at))
);
