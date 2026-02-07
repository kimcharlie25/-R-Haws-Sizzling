-- Migration script to add R-Haws Sizzling menu items
-- Modified: Added explicit UUID generation for all IDs to fix "null value in column id" error.

DO $$
DECLARE
  -- Category IDs
  cat_burgers_id uuid;
  cat_sizzling_id uuid;
  cat_silog_id uuid;
  cat_wings_id uuid;
  cat_sandwich_id uuid;
  cat_snacks_id uuid;
  cat_combo_id uuid;
  cat_beverage_id uuid;
  cat_addons_id uuid;

  -- Menu Item IDs (for items with variations)
  item_giant_beef_id uuid;
  item_milk_tea_id uuid;
  
BEGIN
  -- 1. FAMOUS COLORED GIANT BURGERS
  INSERT INTO public.categories (id, name, icon, sort_order, active)
  VALUES (gen_random_uuid(), 'Famous Colored Giant Burgers', '🍔', 10, true)
  RETURNING id INTO cat_burgers_id;

  -- Giant Beef Burger
  INSERT INTO public.menu_items (id, category, name, description, base_price, available, image_url)
  VALUES (gen_random_uuid(), cat_burgers_id, 'Giant Beef Burger', 'Choose your color. Served with melted cheese and chips.', 99, true, null)
  RETURNING id INTO item_giant_beef_id;

  INSERT INTO public.variations (id, menu_item_id, name, price) VALUES
  (gen_random_uuid(), item_giant_beef_id, 'Black', 0),
  (gen_random_uuid(), item_giant_beef_id, 'Red', 0),
  (gen_random_uuid(), item_giant_beef_id, 'Purple', 0),
  (gen_random_uuid(), item_giant_beef_id, 'Green', 0),
  (gen_random_uuid(), item_giant_beef_id, 'Blue', 0);

  -- Giant Bacon Cheeseburger
  INSERT INTO public.menu_items (id, category, name, description, base_price, available, image_url)
  VALUES (gen_random_uuid(), cat_burgers_id, 'Giant Bacon Cheeseburger', 'Bacon Overload. Served with melted cheese and chips.', 130, true, null);

  -- Double Giant Burger
  INSERT INTO public.menu_items (id, category, name, description, base_price, available, image_url)
  VALUES (gen_random_uuid(), cat_burgers_id, 'Double Giant Burger', 'Served with melted cheese and chips.', 150, true, null);

  -- Spicy BBQ Burger
  INSERT INTO public.menu_items (id, category, name, description, base_price, available, image_url)
  VALUES (gen_random_uuid(), cat_burgers_id, 'Spicy BBQ Burger', 'With Bacon. Served with melted cheese and chips.', 150, true, null);

  -- Pizza Size Burger
  INSERT INTO public.menu_items (id, category, name, description, base_price, available, image_url)
  VALUES (gen_random_uuid(), cat_burgers_id, 'Pizza Size Burger', '8 Inches/8 Slices. Good for 3-4 pax.', 395, true, null);

  -- Dwarf Mini Colored Burgers
  INSERT INTO public.menu_items (id, category, name, description, base_price, available, image_url)
  VALUES (gen_random_uuid(), cat_burgers_id, 'Dwarf Mini Colored Burgers', 'Buy 1 Take 1. With chips, tomato, cheese, lettuce, & cucumber.', 79, true, null);


  -- 2. SIZZLING PLATES
  INSERT INTO public.categories (id, name, icon, sort_order, active)
  VALUES (gen_random_uuid(), 'Sizzling Plates', '🥘', 20, true)
  RETURNING id INTO cat_sizzling_id;

  INSERT INTO public.menu_items (id, category, name, description, base_price, available, image_url) VALUES
  (gen_random_uuid(), cat_sizzling_id, 'Sisig', 'Sizzling Sisig', 130, true, null),
  (gen_random_uuid(), cat_sizzling_id, 'Porkchop', 'Sizzling Porkchop', 130, true, null),
  (gen_random_uuid(), cat_sizzling_id, 'Liempo', 'Sizzling Liempo', 130, true, null),
  (gen_random_uuid(), cat_sizzling_id, 'Hungarian', 'Sizzling Hungarian', 120, true, null),
  (gen_random_uuid(), cat_sizzling_id, 'Chicken Leg', 'Sizzling Chicken Leg', 125, true, null),
  (gen_random_uuid(), cat_sizzling_id, 'Burger Steak', 'Sizzling Burger Steak', 120, true, null),
  (gen_random_uuid(), cat_sizzling_id, 'Sizzling Hotdog', 'Ala carte', 130, true, null),
  (gen_random_uuid(), cat_sizzling_id, 'Sizzling Tofu', 'Ala carte', 120, true, null);


  -- 3. ALL DAY BREAKFAST (SILOGS)
  INSERT INTO public.categories (id, name, icon, sort_order, active)
  VALUES (gen_random_uuid(), 'All Day Breakfast (Silogs)', '🍳', 30, true)
  RETURNING id INTO cat_silog_id;

  INSERT INTO public.menu_items (id, category, name, description, base_price, available, image_url) VALUES
  (gen_random_uuid(), cat_silog_id, 'Tapsilog', 'Beef Tapa with Rice and Egg', 98, true, null),
  (gen_random_uuid(), cat_silog_id, 'Tocilog', 'Tocino with Rice and Egg', 98, true, null),
  (gen_random_uuid(), cat_silog_id, 'Porksilog', 'Pork Chop with Rice and Egg', 98, true, null),
  (gen_random_uuid(), cat_silog_id, 'Chixsilog', 'Chicken with Rice and Egg', 98, true, null),
  (gen_random_uuid(), cat_silog_id, 'Hungarian Silog', 'Hungarian Sausage with Rice and Egg', 95, true, null),
  (gen_random_uuid(), cat_silog_id, 'Hamsilog', 'Ham with Rice and Egg', 78, true, null),
  (gen_random_uuid(), cat_silog_id, 'Hotsilog', 'Hotdog with Rice and Egg', 78, true, null),
  (gen_random_uuid(), cat_silog_id, 'Longsilog', 'Longganisa with Rice and Egg', 78, true, null),
  (gen_random_uuid(), cat_silog_id, 'Bangsilog', 'Bangus with Rice and Egg', 108, true, null),
  (gen_random_uuid(), cat_silog_id, 'Spamsilog', 'Spam with Rice and Egg', 100, true, null);


  -- 4. FLAVORED WINGS
  INSERT INTO public.categories (id, name, icon, sort_order, active)
  VALUES (gen_random_uuid(), 'Flavored Wings', '🍗', 40, true)
  RETURNING id INTO cat_wings_id;

  INSERT INTO public.menu_items (id, category, name, description, base_price, available, image_url) VALUES
  (gen_random_uuid(), cat_wings_id, 'Buffalo Spicy Wings', '3 Pieces with Rice', 120, true, null),
  (gen_random_uuid(), cat_wings_id, 'Bacon & Cheese Wings', '3 Pieces with Rice', 120, true, null),
  (gen_random_uuid(), cat_wings_id, 'Salted Egg Wings', '3 Pieces with Rice', 120, true, null),
  (gen_random_uuid(), cat_wings_id, 'Hickory Smoke BBQ Wings', '3 Pieces with Rice', 120, true, null),
  (gen_random_uuid(), cat_wings_id, 'Spicy Salted Egg Wings', '3 Pieces with Rice', 120, true, null),
  (gen_random_uuid(), cat_wings_id, 'Garlic Parmesan Wings', '3 Pieces with Rice', 120, true, null);


  -- 5. SANDWICHES & HOTDOGS
  INSERT INTO public.categories (id, name, icon, sort_order, active)
  VALUES (gen_random_uuid(), 'Sandwiches & Hotdogs', '🌭', 50, true)
  RETURNING id INTO cat_sandwich_id;

  INSERT INTO public.menu_items (id, category, name, description, base_price, available, image_url) VALUES
  (gen_random_uuid(), cat_sandwich_id, 'Jolly Hotdog + Fries', 'Classic hotdog with fries', 70, true, null),
  (gen_random_uuid(), cat_sandwich_id, 'Hungarian Sandwich', 'In colored cake bun', 85, true, null),
  (gen_random_uuid(), cat_sandwich_id, 'Footlong', '12 Inches Ruler', 85, true, null),
  (gen_random_uuid(), cat_sandwich_id, 'Tuna Ranch', 'Tuna sandwich', 135, true, null),
  (gen_random_uuid(), cat_sandwich_id, 'Clubhouse', 'Classic clubhouse sandwich', 155, true, null);


  -- 6. SNACKS & SIDES
  INSERT INTO public.categories (id, name, icon, sort_order, active)
  VALUES (gen_random_uuid(), 'Snacks & Sides', '🍟', 60, true)
  RETURNING id INTO cat_snacks_id;

  INSERT INTO public.menu_items (id, category, name, description, base_price, available, image_url) VALUES
  (gen_random_uuid(), cat_snacks_id, 'Nachos Overload', 'Nachos with toppings', 99, true, null),
  (gen_random_uuid(), cat_snacks_id, 'Nuggets & Fries', 'With BBQ sauce', 119, true, null),
  (gen_random_uuid(), cat_snacks_id, 'Melted Cheese Fries', 'In a cup', 39, true, null),
  (gen_random_uuid(), cat_snacks_id, 'Fries', 'Classic Fries', 59, true, null),
  (gen_random_uuid(), cat_snacks_id, 'Nachos Fries', 'Nachos and Fries combo', 89, true, null),
  (gen_random_uuid(), cat_snacks_id, 'Pancit Miki', 'Solo Order', 65, true, null);


  -- 7. COMBO MEALS & BOODLE
  INSERT INTO public.categories (id, name, icon, sort_order, active)
  VALUES (gen_random_uuid(), 'Combo Meals & Boodle', '🍱', 70, true)
  RETURNING id INTO cat_combo_id;

  INSERT INTO public.menu_items (id, category, name, description, base_price, available, image_url) VALUES
  (gen_random_uuid(), cat_combo_id, 'Combo 1', 'Flavored Wings + Rice + Drink', 150, true, null),
  (gen_random_uuid(), cat_combo_id, 'Combo 2', '3pcs Fried Wings (Buffalo) + Rice + Drink', 150, true, null),
  (gen_random_uuid(), cat_combo_id, 'Combo 3', 'Tapsilog Beef + Drink', 130, true, null),
  (gen_random_uuid(), cat_combo_id, 'Burger Boodle', 'Good for 2. Includes: 2 Giant Burgers, 4 Wings, 2 Nachos', 359, true, null);


  -- 8. BEVERAGES
  INSERT INTO public.categories (id, name, icon, sort_order, active)
  VALUES (gen_random_uuid(), 'Beverages', '🥤', 80, true)
  RETURNING id INTO cat_beverage_id;

  INSERT INTO public.menu_items (id, category, name, description, base_price, available, image_url) VALUES
  (gen_random_uuid(), cat_beverage_id, 'Blue Lemonade with Nata', 'Add-on price when bought with meal', 35, true, null),
  (gen_random_uuid(), cat_beverage_id, 'Blue Lemonade (Solo)', 'Solo order', 65, true, null),
  (gen_random_uuid(), cat_beverage_id, 'House Ice Tea', 'Refreshing Ice Tea', 65, true, null);

  -- Milk Tea
  INSERT INTO public.menu_items (id, category, name, description, base_price, available, image_url)
  VALUES (gen_random_uuid(), cat_beverage_id, 'Milk Tea', 'Available Flavors: Okinawa, Wintermelon, Salted Caramel, Cookies & Cream', 45, true, null)
  RETURNING id INTO item_milk_tea_id;

  INSERT INTO public.variations (id, menu_item_id, name, price) VALUES
  (gen_random_uuid(), item_milk_tea_id, 'Small', 0),    -- Base price 45 + 0 = 45
  (gen_random_uuid(), item_milk_tea_id, 'Large', 10);   -- Base price 45 + 10 = 55

  -- Iced Coffee list
  INSERT INTO public.menu_items (id, category, name, description, base_price, available, image_url) VALUES
  (gen_random_uuid(), cat_beverage_id, 'Iced Salted Coffee', 'Iced Coffee', 65, true, null),
  (gen_random_uuid(), cat_beverage_id, 'Iced French Vanilla', 'Iced Coffee', 65, true, null),
  (gen_random_uuid(), cat_beverage_id, 'Iced Caramel Macchiato', 'Iced Coffee', 75, true, null),
  (gen_random_uuid(), cat_beverage_id, 'Iced Cafe Mocha', 'Iced Coffee', 75, true, null);


  -- 9. ADD-ONS
  INSERT INTO public.categories (id, name, icon, sort_order, active)
  VALUES (gen_random_uuid(), 'Add-ons', '🍚', 90, true)
  RETURNING id INTO cat_addons_id;

  INSERT INTO public.menu_items (id, category, name, description, base_price, available, image_url) VALUES
  (gen_random_uuid(), cat_addons_id, 'Plain Rice', 'Extra Rice', 20, true, null),
  (gen_random_uuid(), cat_addons_id, 'Garlic Rice', 'Extra Garlic Rice', 25, true, null),
  (gen_random_uuid(), cat_addons_id, 'Egg', 'Extra Egg', 15, true, null);

END $$;
