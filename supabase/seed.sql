-- Starter dishes. Safe to run again: existing slugs are updated, not duplicated.
insert into public.menu_items (slug, name, english_name, description, price_yen, category, image_url, sort_order, is_active)
values
  ('kitsune-udon', 'きつねうどん', 'Kitsune Udon', '甘辛く炊いたお揚げと、昆布の香るやさしい出汁。', 680, 'udon', '/foods/oishii-home/menu-kitsune-refresh.png', 10, true),
  ('tempura-udon', '海老天ぷらうどん', 'Tempura Udon', '揚げたての海老天と、もちもちの自家製麺。', 1100, 'tempura', '/foods/oishii-home/menu-tempura-refresh.png', 20, true),
  ('kamatama-mentaiko', '釜玉明太うどん', 'Kamatama Mentaiko', '卵と明太子をからめて味わう、人気の一杯。', 850, 'udon', '/foods/oishii-home/menu-kamatama-refresh.png', 30, true),
  ('special-beef-udon', '特製肉うどん', 'Special Beef Udon', 'やわらかな牛肉と、甘みのある特製出汁。', 980, 'udon', '/foods/oishii-home/menu-beef-refresh.png', 40, true),
  -- 御膳: single dish + ¥250
  ('kitsune-udon-set', 'きつねうどん御膳', 'Kitsune Udon Set', '甘辛いお揚げとかまぼこのうどんに、大根おろし・七味と温かいお茶を添えて。', 930, 'set', '/foods/oishii-home/set-kitsune-udon.jpg', 50, true),
  ('kamatama-mentaiko-set', '釜玉明太うどん御膳', 'Kamatama Mentaiko Set', '卵黄・明太子・バターをからめる釜玉に、刻み海苔と温かいお茶を添えて。', 1100, 'set', '/foods/oishii-home/set-kamatama-mentaiko.jpg', 60, true),
  ('special-beef-udon-set', '特製肉うどん御膳', 'Special Beef Udon Set', 'やわらかな牛肉に半熟卵とかまぼこをのせて。七味と温かいお茶付き。', 1230, 'set', '/foods/oishii-home/set-beef-udon.jpg', 70, true),
  ('tempura-udon-set', '海老天ぷらうどん御膳', 'Tempura Udon Set', '海老天二本とお揚げ、野菜天を添えて。すだちと大根おろし、温かいお茶付き。', 1350, 'set', '/foods/oishii-home/set-tempura-udon.jpg', 80, true)
on conflict (slug) do update set
  name = excluded.name,
  english_name = excluded.english_name,
  description = excluded.description,
  price_yen = excluded.price_yen,
  category = excluded.category,
  image_url = excluded.image_url,
  sort_order = excluded.sort_order,
  is_active = excluded.is_active;

-- Retired sets: hidden from the menu, kept so past orders still reference them.
update public.menu_items
set is_active = false
where slug in ('seasonal-tempura-set', 'kamaage-tempura-set');
