INSERT INTO location (name) VALUES
('London'),
('Berlin'),
('Warsaw');

INSERT INTO item (name) VALUES
('laptop'),
('monitor'),
('phone');

INSERT INTO inventory (location_id, item_id, quantity) VALUES
(3, 1, 20),
(3, 2, 13),
(2, 3, 534);

SELECT 
    i.name AS item_name, 
    l.name AS location_name, 
    inv.quantity
FROM inventory inv
JOIN item i ON inv.item_id = i.id
JOIN location l ON inv.location_id = l.id;

INSERT INTO audit (event, data, user_name) 
VALUES ('test', '{"x": "zzz", "y": 2}', 'john');

SELECT * FROM audit;
