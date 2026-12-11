-- Starter dishes. Safe to run again: existing slugs are updated, not duplicated.
insert into public.menu_items (slug, name, english_name, description, price_yen, category, image_url, sort_order)
values
  ('kitsune-udon', 'きつねうどん', 'Kitsune Udon', '甘辛く炊いたお揚げと、昆布の香るやさしい出汁。', 680, 'udon', '/foods/oishii-home/menu-kitsune-refresh.png', 10),
  ('tempura-udon', '海老天ぷらうどん', 'Tempura Udon', '揚げたての海老天と、もちもちの自家製麺。', 1100, 'tempura', '/foods/oishii-home/menu-tempura-refresh.png', 20),
  ('kamatama-mentaiko', '釜玉明太うどん', 'Kamatama Mentaiko', '卵と明太子をからめて味わう、人気の一杯。', 850, 'udon', '/foods/oishii-home/menu-kamatama-refresh.png', 30),
  ('special-beef-udon', '特製肉うどん', 'Special Beef Udon', 'やわらかな牛肉と、甘みのある特製出汁。', 980, 'udon', '/foods/oishii-home/menu-beef-refresh.png', 40),
  ('seasonal-tempura-set', '季節の天ぷら御膳', 'Seasonal Tempura Set', '季節の小鉢と揚げたて天ぷらを楽しむ御膳。', 1480, 'set', '/foods/oishii-home/seasonal-tempura-set.jpg', 50),
  ('kamaage-tempura-set', '釜揚げうどんと天ぷらセット', 'Kamaage Udon & Tempura Set', 'もちもちの釜揚げうどんを、揚げたて野菜と一緒に。', 1350, 'set', '/foods/oishii-home/seasonal-udon-set.jpg', 60)
on conflict (slug) do update set
  name = excluded.name,
  english_name = excluded.english_name,
  description = excluded.description,
  price_yen = excluded.price_yen,
  category = excluded.category,
  image_url = excluded.image_url,
  sort_order = excluded.sort_order;
