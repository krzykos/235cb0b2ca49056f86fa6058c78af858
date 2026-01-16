CREATE TABLE location (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name varchar(255)
);

CREATE TABLE item (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name varchar(255)
);

CREATE TABLE inventory (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    location_id bigint REFERENCES location(id),
    item_id bigint REFERENCES item(id),
    quantity int NOT NULL,

    CONSTRAINT chk_inventory_quantity_positive CHECK (quantity >= 0),
    CONSTRAINT uq_inventory_item_location UNIQUE (item_id, location_id)
);

CREATE TABLE audit (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    event varchar(50) NOT NULL,
    data jsonb NOT NULL,
    user_name varchar(100) NOT NULL,
    occurred_at timestamp with time zone DEFAULT now()
);
