PRAGMA foreign_keys=OFF;
BEGIN TRANSACTION;
CREATE TABLE themes (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    primary_color TEXT NOT NULL,
    primary_foreground TEXT NOT NULL,
    secondary_color TEXT NOT NULL,
    secondary_foreground TEXT NOT NULL,
    background TEXT NOT NULL,
    surface TEXT NOT NULL,
    muted TEXT NOT NULL,
    muted_foreground TEXT NOT NULL,
    border TEXT NOT NULL,
    gold TEXT NOT NULL,
    overlay TEXT NOT NULL,
    blush TEXT NOT NULL,
    is_default INTEGER NOT NULL DEFAULT 0,
    sort INTEGER NOT NULL DEFAULT 0
);
INSERT INTO themes VALUES(1,'Pink','#e8b4b8','#ffffff','#fce4ec','#4a2c2e','#fdf8f8','#ffffff','#f5e6e6','#8b6b6b','#e8b4b8','#d4a574','#00000040','#ffe4e6',1,1);
INSERT INTO themes VALUES(2,'Lilac','#c8b6e8','#ffffff','#e8e0f5','#3d2f5e','#faf8fc','#ffffff','#f0e8f5','#7b6b8b','#c8b6e8','#d4a574','#00000040','#f0e6f8',0,2);
INSERT INTO themes VALUES(3,'Terqoise','#7dd3c0','#ffffff','#e0f5f2','#1e4d45','#f5fdfb','#ffffff','#e8f5f2','#5a8b82','#7dd3c0','#d4a574','#00000040','#e6f8f5',0,3);
INSERT INTO themes VALUES(4,'Dark','#1a1a2e','#eaeaea','#16213e','#eaeaea','#0f0f1a','#1a1a2e','#16213e','#8a8a9a','#2a2a4e','#d4a574','#00000080','#1a1a2e',0,4);
CREATE TABLE categories (
    id INTEGER PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    sort INTEGER NOT NULL DEFAULT 0
  );
INSERT INTO categories VALUES(1,'celebrations','Celebrations',0);
INSERT INTO categories VALUES(2,'cupcakes-more','Cupcakes & more',1);
INSERT INTO categories VALUES(3,'graduation','Graduation',2);
INSERT INTO categories VALUES(4,'kids','Kids',3);
INSERT INTO categories VALUES(5,'sculpted','Sculpted',4);
INSERT INTO categories VALUES(6,'wedding','Wedding',5);
CREATE TABLE images (
    id INTEGER PRIMARY KEY,
    src TEXT NOT NULL,
    alt TEXT NOT NULL,
    category_id INTEGER NOT NULL REFERENCES categories(id),
    width INTEGER,
    height INTEGER,
    sort INTEGER NOT NULL DEFAULT 0,
    featured INTEGER NOT NULL DEFAULT 0
  );
INSERT INTO images VALUES(1,'https://pub-xxx.r2.dev/assets/crazy/Celebrations/0_IMG_3530.JPEG','Celebrations',1,1536,2048,0,1);
INSERT INTO images VALUES(2,'https://pub-xxx.r2.dev/assets/crazy/Celebrations/1_IMG_4901.JPEG','Celebrations',1,921,1489,1,0);
INSERT INTO images VALUES(3,'https://pub-xxx.r2.dev/assets/crazy/Celebrations/10_IMG_2454.JPEG','Celebrations',1,960,960,2,0);
INSERT INTO images VALUES(4,'https://pub-xxx.r2.dev/assets/crazy/Celebrations/11_IMG_1731.JPEG','Celebrations',1,540,960,3,0);
INSERT INTO images VALUES(5,'https://pub-xxx.r2.dev/assets/crazy/Celebrations/12_IMG_4928.JPEG','Celebrations',1,1290,1187,4,0);
INSERT INTO images VALUES(6,'https://pub-xxx.r2.dev/assets/crazy/Celebrations/13_IMG_3518.JPEG','Celebrations',1,1440,1646,5,0);
INSERT INTO images VALUES(7,'https://pub-xxx.r2.dev/assets/crazy/Celebrations/14_IMG_4022.JPEG','Celebrations',1,828,821,6,0);
INSERT INTO images VALUES(8,'https://pub-xxx.r2.dev/assets/crazy/Celebrations/15_IMG_4917.JPEG','Celebrations',1,1290,1402,7,0);
INSERT INTO images VALUES(9,'https://pub-xxx.r2.dev/assets/crazy/Celebrations/16_IMG_4918.JPEG','Celebrations',1,1290,1609,8,0);
INSERT INTO images VALUES(10,'https://pub-xxx.r2.dev/assets/crazy/Celebrations/17_IMG_4838.JPEG','Celebrations',1,1270,1631,9,0);
INSERT INTO images VALUES(11,'https://pub-xxx.r2.dev/assets/crazy/Celebrations/18_IMG_4865_white_background.JPEG','Celebrations',1,851,1114,10,0);
INSERT INTO images VALUES(12,'https://pub-xxx.r2.dev/assets/crazy/Celebrations/19_IMG_4910.JPEG','Celebrations',1,1277,1866,11,0);
INSERT INTO images VALUES(13,'https://pub-xxx.r2.dev/assets/crazy/Celebrations/2_IMG_4897.JPEG','Celebrations',1,1272,1593,12,0);
INSERT INTO images VALUES(14,'https://pub-xxx.r2.dev/assets/crazy/Celebrations/20_IMG_4920.JPEG','Celebrations',1,1290,1595,13,0);
INSERT INTO images VALUES(15,'https://pub-xxx.r2.dev/assets/crazy/Celebrations/21_IMG_4899.JPEG','Celebrations',1,1265,1582,14,0);
INSERT INTO images VALUES(16,'https://pub-xxx.r2.dev/assets/crazy/Celebrations/22_IMG_4967.jpg','Celebrations',1,1290,1398,15,0);
INSERT INTO images VALUES(17,'https://pub-xxx.r2.dev/assets/crazy/Celebrations/23_IMG_4932.JPEG','Celebrations',1,1290,1592,16,0);
INSERT INTO images VALUES(18,'https://pub-xxx.r2.dev/assets/crazy/Celebrations/24_IMG_1378.JPEG','Celebrations',1,1536,2048,17,0);
INSERT INTO images VALUES(19,'https://pub-xxx.r2.dev/assets/crazy/Celebrations/25_IMG_2634.JPEG','Celebrations',1,540,960,18,0);
INSERT INTO images VALUES(20,'https://pub-xxx.r2.dev/assets/crazy/Celebrations/26_IMG_4869.JPG','Celebrations',1,1032,1523,19,0);
INSERT INTO images VALUES(21,'https://pub-xxx.r2.dev/assets/crazy/Celebrations/27_IMG_4929.JPEG','Celebrations',1,1290,1260,20,0);
INSERT INTO images VALUES(22,'https://pub-xxx.r2.dev/assets/crazy/Celebrations/28_IMG_4966.jpg','Celebrations',1,720,1272,21,0);
INSERT INTO images VALUES(23,'https://pub-xxx.r2.dev/assets/crazy/Celebrations/29_IMG_2544.JPEG','Celebrations',1,2340,4160,22,0);
INSERT INTO images VALUES(24,'https://pub-xxx.r2.dev/assets/crazy/Celebrations/3_IMG_4923.JPEG','Celebrations',1,1270,1280,23,0);
INSERT INTO images VALUES(25,'https://pub-xxx.r2.dev/assets/crazy/Celebrations/4_IMG_4937.JPEG','Celebrations',1,1279,1595,24,0);
INSERT INTO images VALUES(26,'https://pub-xxx.r2.dev/assets/crazy/Celebrations/5_IMG_4873.JPEG','Celebrations',1,1290,1562,25,0);
INSERT INTO images VALUES(27,'https://pub-xxx.r2.dev/assets/crazy/Celebrations/6_IMG_4884.JPEG','Celebrations',1,1290,1936,26,0);
INSERT INTO images VALUES(28,'https://pub-xxx.r2.dev/assets/crazy/Celebrations/8_IMG_0811.JPEG','Celebrations',1,960,960,27,0);
INSERT INTO images VALUES(29,'https://pub-xxx.r2.dev/assets/crazy/Celebrations/9_IMG_4909.JPEG','Celebrations',1,966,958,28,0);
INSERT INTO images VALUES(30,'https://pub-xxx.r2.dev/assets/crazy/Cupcakes & more/0_IMG_4858.JPEG','Cupcakes & more',2,1096,1360,29,1);
INSERT INTO images VALUES(31,'https://pub-xxx.r2.dev/assets/crazy/Cupcakes & more/1_IMG_4926.JPEG','Cupcakes & more',2,1091,2024,30,0);
INSERT INTO images VALUES(32,'https://pub-xxx.r2.dev/assets/crazy/Cupcakes & more/3_IMG_2565.JPEG','Cupcakes & more',2,4160,2340,31,0);
INSERT INTO images VALUES(33,'https://pub-xxx.r2.dev/assets/crazy/Cupcakes & more/4_IMG_2566.JPEG','Cupcakes & more',2,2340,4160,32,0);
INSERT INTO images VALUES(34,'https://pub-xxx.r2.dev/assets/crazy/Cupcakes & more/5_IMG_4872.JPEG','Cupcakes & more',2,1290,975,33,0);
INSERT INTO images VALUES(35,'https://pub-xxx.r2.dev/assets/crazy/Graduation/0_IMG_4849.JPEG','Graduation',3,1100,1471,34,1);
INSERT INTO images VALUES(36,'https://pub-xxx.r2.dev/assets/crazy/Graduation/1_IMG_4935.JPEG','Graduation',3,1290,1276,35,0);
INSERT INTO images VALUES(37,'https://pub-xxx.r2.dev/assets/crazy/Graduation/2_IMG_4936.JPEG','Graduation',3,1290,1269,36,0);
INSERT INTO images VALUES(38,'https://pub-xxx.r2.dev/assets/crazy/Kids/0_IMG_4839.JPEG','Kids',4,1290,1973,37,1);
INSERT INTO images VALUES(39,'https://pub-xxx.r2.dev/assets/crazy/Kids/1_IMG_4876.JPEG','Kids',4,1290,1276,38,0);
INSERT INTO images VALUES(40,'https://pub-xxx.r2.dev/assets/crazy/Kids/2_IMG_4896.JPEG','Kids',4,1096,2095,39,0);
INSERT INTO images VALUES(41,'https://pub-xxx.r2.dev/assets/crazy/Kids/3_IMG_4913.JPEG','Kids',4,1290,1912,40,0);
INSERT INTO images VALUES(42,'https://pub-xxx.r2.dev/assets/crazy/Kids/4_IMG_2520.JPEG','Kids',4,676,960,41,0);
INSERT INTO images VALUES(43,'https://pub-xxx.r2.dev/assets/crazy/Kids/5_IMG_4968.jpg','Kids',4,1290,1599,42,0);
INSERT INTO images VALUES(44,'https://pub-xxx.r2.dev/assets/crazy/Kids/6_IMG_4914.JPEG','Kids',4,1290,1603,43,0);
INSERT INTO images VALUES(45,'https://pub-xxx.r2.dev/assets/crazy/Kids/7_IMG_4886.JPEG','Kids',4,1290,1938,44,0);
INSERT INTO images VALUES(46,'https://pub-xxx.r2.dev/assets/crazy/Kids/8_IMG_4845.JPEG','Kids',4,823,927,45,0);
INSERT INTO images VALUES(47,'https://pub-xxx.r2.dev/assets/crazy/Sculpted/0_IMG_4944.JPEG','Sculpted',5,1290,1264,46,1);
INSERT INTO images VALUES(48,'https://pub-xxx.r2.dev/assets/crazy/Sculpted/1_IMG_4940.JPEG','Sculpted',5,1290,1291,47,0);
INSERT INTO images VALUES(49,'https://pub-xxx.r2.dev/assets/crazy/Sculpted/2_IMG_4903.JPEG','Sculpted',5,1280,1627,48,0);
INSERT INTO images VALUES(50,'https://pub-xxx.r2.dev/assets/crazy/Sculpted/3_IMG_4969.jpg','Sculpted',5,687,1416,49,0);
INSERT INTO images VALUES(51,'https://pub-xxx.r2.dev/assets/crazy/Sculpted/4_IMG_4854.JPEG','Sculpted',5,1290,1721,50,0);
INSERT INTO images VALUES(52,'https://pub-xxx.r2.dev/assets/crazy/Sculpted/5_IMG_6282.JPEG','Sculpted',5,1080,1349,51,0);
INSERT INTO images VALUES(53,'https://pub-xxx.r2.dev/assets/crazy/Sculpted/6_IMG_4942.JPEG','Sculpted',5,1290,1609,52,0);
INSERT INTO images VALUES(54,'https://pub-xxx.r2.dev/assets/crazy/Sculpted/7_IMG_3524.JPEG','Sculpted',5,1536,2048,53,0);
INSERT INTO images VALUES(55,'https://pub-xxx.r2.dev/assets/crazy/Sculpted/8_IMG_4933.JPEG','Sculpted',5,1290,1284,54,0);
INSERT INTO images VALUES(56,'https://pub-xxx.r2.dev/assets/crazy/Sculpted/9_IMG_4898.JPEG','Sculpted',5,1147,2060,55,0);
INSERT INTO images VALUES(57,'https://pub-xxx.r2.dev/assets/crazy/Wedding/0_IMG_4922.JPEG','Wedding',6,1290,1472,56,1);
CREATE TABLE videos (
    id INTEGER PRIMARY KEY,
    src TEXT NOT NULL,
    title TEXT NOT NULL,
    category_id INTEGER NOT NULL REFERENCES categories(id),
    sort INTEGER NOT NULL DEFAULT 0
  );
INSERT INTO videos VALUES(1,'https://pub-xxx.r2.dev/assets/videos/0_cake-finish.mp4','The finishing touch',6,0);
INSERT INTO videos VALUES(2,'https://pub-xxx.r2.dev/assets/videos/1_cake-detail.mp4','Sculpting the details',1,1);
CREATE TABLE testimonials (
    id INTEGER PRIMARY KEY,
    author TEXT NOT NULL,
    initials TEXT NOT NULL,
    review_date TEXT NOT NULL,
    quote TEXT NOT NULL,
    rating INTEGER NOT NULL DEFAULT 5,
    published INTEGER NOT NULL DEFAULT 1,
    sort INTEGER NOT NULL DEFAULT 0
  );
INSERT INTO testimonials VALUES(1,'Heather Vagen','H','9/17/2025','We think we had the best wedding cake ever!! Your Legos looked like real Legos!!! The Lego people were so us!!! And the taste of the cake and buttercream, best ever!! We received so many compliments on our cake. You helped make our day perfect, thank you so much!',5,1,0);
INSERT INTO testimonials VALUES(2,'Margerita Moore','M','8/4/2025','Marwa Crazy Cakes came thru again. I have had several cakes and items and was never disappointed.',5,1,1);
INSERT INTO testimonials VALUES(3,'Ed Moore','E','7/30/2025','Seema made a cake that looked exactly like my house because our house is 100 years old this year. What a marvelous cake! Everyone was blown away, and the cake was so delicious as well. Just stunning!',5,1,2);
CREATE TABLE content (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
INSERT INTO content VALUES('home.hero.title','✨ YES, Art can be Edible! ✨');
INSERT INTO content VALUES('home.hero.tagline','Where imagination meets craftsmanship — luxury cakes sculpted into unforgettable works of art.');
INSERT INTO content VALUES('home.hero.body','At Marwa Crazy Cakes, we transform imagination into breathtaking cakes — from sculpted masterpieces to elegant wedding designs. Each creation is a blend of artistry and flavor, crafted to leave a lasting impression.');
INSERT INTO content VALUES('home.hero.cta.gallery','Explore Our Cakes');
INSERT INTO content VALUES('home.hero.cta.contact','Request a Custom Design');
INSERT INTO content VALUES('home.teaser.title','Explore the Studio');
INSERT INTO content VALUES('home.teaser.eyebrow','Every visit begins with a little wonder');
INSERT INTO content VALUES('home.cards.link','Visit page');
INSERT INTO content VALUES('home.card.about.title','About Us');
INSERT INTO content VALUES('home.card.about.alt','Seema Acharya, founder and cake artist at Marwa Crazy Cakes');
INSERT INTO content VALUES('home.card.about.blurb','Meet Seema Acharya, the storyteller and sugar artist behind every creation.');
INSERT INTO content VALUES('home.card.gallery.title','Gallery');
INSERT INTO content VALUES('home.card.gallery.alt','Custom architectural celebration cake');
INSERT INTO content VALUES('home.card.gallery.blurb','Browse sculpted showpieces, wedding cakes, cupcakes and edible art.');
INSERT INTO content VALUES('home.card.reviews.title','Reviews');
INSERT INTO content VALUES('home.card.reviews.alt','Celebrating excellence in cake artistry');
INSERT INTO content VALUES('home.card.reviews.blurb','Read what couples and families say about their Marwa Crazy Cakes experience.');
INSERT INTO content VALUES('home.card.pricing.title','Pricing');
INSERT INTO content VALUES('home.card.pricing.alt','Elegant tiered wedding cake');
INSERT INTO content VALUES('home.card.pricing.blurb','Starting prices for custom, sculpted and wedding cakes, plus cupcakes.');
INSERT INTO content VALUES('home.cta.text','Ready to create your own masterpiece?');
INSERT INTO content VALUES('home.cta.label','Start Your Custom Order');
INSERT INTO content VALUES('about.title','About Us');
INSERT INTO content VALUES('about.eyebrow','The artist, the story, the studio');
INSERT INTO content VALUES('about.headline','Seema Acharya — The Artist Behind the Magic');
INSERT INTO content VALUES('about.intro','Every cake begins with a story. For Seema Acharya, renowned cake artist and founder of Marwa Crazy Cakes in Chagrin Falls, OH, that story is one of artistry, imagination, and devotion to craft. Her work—spanning sculpted showpieces, towering wedding cakes, and avant-garde sugar art—has earned her recognition on Netflix''s Sugar Rush, Food Network competitions, and in the pages of Cake Masters Magazine.');
INSERT INTO content VALUES('about.introItalic','Seema is not just a cake designer—she is a storyteller. Her sugar creations are celebrated for their sculptural elegance, meticulous detail, and the ability to capture the essence of every occasion.');
INSERT INTO content VALUES('about.imageAlt','Seema Acharya, cake designer and sugar artist, founder of Marwa Crazy Cakes');
INSERT INTO content VALUES('about.experienceTitle','An Experience, Not Just a Cake');
INSERT INTO content VALUES('about.experienceP1','At Marwa Crazy Cakes, the journey is as meaningful as the cake itself. For our couples, the wedding cake tasting is a cherished part of the process—a moment to pause, dream, and savor. Guests are welcomed into a warm, personalized consultation where they sample flavors, discuss inspirations, and explore designs that reflect their unique story.');
INSERT INTO content VALUES('about.experienceP2','Seema listens with care, sketches ideas, and transforms visions into edible art. The process is intimate, refined, and memorable—ensuring that by the time your wedding day arrives, the cake feels like it was created exclusively for you.');
INSERT INTO content VALUES('about.communityTitle','Rooted in Community, Licensed for Trust');
INSERT INTO content VALUES('about.communityP1','Marwa Crazy Cakes is proudly local and licensed, serving Chagrin Falls and the greater Cleveland community with artistry backed by professionalism. Each creation is made with the highest standards of safety, quality, and care.');
INSERT INTO content VALUES('about.quote','Marwa Crazy Cakes isn''t just about cake. It''s about wonder, memory, and art that you can taste.');
INSERT INTO content VALUES('about.cta.gallery','See Our Work');
INSERT INTO content VALUES('about.cta.contact','Begin Your Cake Story');
INSERT INTO content VALUES('reviews.hero.title','Reviews & Testimonials');
INSERT INTO content VALUES('reviews.hero.subtitle','Celebrating excellence in sugar artistry');
INSERT INTO content VALUES('reviews.hero.body','Our dedication to craft is celebrated across every platform and occasion.');
INSERT INTO content VALUES('reviews.intro','Founded by Seema Acharya, Marwa Crazy Cakes in Chagrin Falls, OH has been honored with national awards, television appearances, and features in leading publications. Our clients'' testimonials are a testament to artistry, innovation, and dedication to crafting unforgettable cakes.');
INSERT INTO content VALUES('reviews.sectionTitle','Client Reviews');
INSERT INTO content VALUES('reviews.sectionSubtitle','Hear what our clients say about their experience with Marwa Crazy Cakes');
INSERT INTO content VALUES('reviews.instagramLinkText','★ Read More Reviews on Instagram ★');
INSERT INTO content VALUES('pricing.title','Cake Pricing');
INSERT INTO content VALUES('pricing.eyebrow','Thoughtfully designed for your special event');
INSERT INTO content VALUES('pricing.intro','Our cakes and other goodies are thoughtfully designed for your special event and are individually priced. To give you an idea of what to expect, we have provided starting prices for each of our products.');
INSERT INTO content VALUES('pricing.imageAlt','Elegant wedding cake with multiple tiers and decorative elements');
INSERT INTO content VALUES('pricing.quotePrompt','Have something else in mind?');
INSERT INTO content VALUES('pricing.quoteButton','Get a quote');
INSERT INTO content VALUES('pricing.item.custom.label','Custom Cakes');
INSERT INTO content VALUES('pricing.item.custom.price','$150 & up');
INSERT INTO content VALUES('pricing.item.sculpted.label','Sculpted Cakes');
INSERT INTO content VALUES('pricing.item.sculpted.price','$300 & up');
INSERT INTO content VALUES('pricing.item.wedding.label','Wedding Cakes');
INSERT INTO content VALUES('pricing.item.wedding.price','$500 & up');
INSERT INTO content VALUES('pricing.item.cupcakes.label','Cupcakes (per dozen)');
INSERT INTO content VALUES('pricing.item.cupcakes.price','$40 & up');
INSERT INTO content VALUES('contact.title','Let''s Create Something Beautiful');
INSERT INTO content VALUES('contact.eyebrow','Ready to bring your vision to life');
INSERT INTO content VALUES('contact.intro','Get in touch to discuss your custom cake needs. We''re excited to be part of your special celebration.');
INSERT INTO content VALUES('contact.sidebarHeading','Get in Touch');
INSERT INTO content VALUES('contact.followUs','Follow Us');
INSERT INTO content VALUES('contact.responseNote','We''ll respond to your inquiry within 24 hours. For urgent requests, please call us directly.');
INSERT INTO content VALUES('contact.appHeading','Get Our App');
INSERT INTO content VALUES('contact.appBody','Download the Marwa Crazy Cakes app for a seamless ordering experience.');
INSERT INTO content VALUES('contact.appStoreLabel','App Store');
INSERT INTO content VALUES('contact.googlePlayLabel','Google Play');
INSERT INTO content VALUES('contact.email','fcabakery@gmail.com');
INSERT INTO content VALUES('contact.phone','216.571.8440');
INSERT INTO content VALUES('contact.phoneHref','12165718440');
INSERT INTO content VALUES('contact.address','Chagrin Falls, OH 44022');
INSERT INTO content VALUES('contact.serviceArea','Serving Bainbridge, Solon, Pepper Pike, Twinsburg, Mayfield and nearby areas');
INSERT INTO content VALUES('gallery.title','Our Gallery');
INSERT INTO content VALUES('gallery.eyebrow','Portfolio of custom creations');
INSERT INTO content VALUES('gallery.description','Explore our portfolio of custom creations, each one unique and crafted with passion. From intimate celebrations to grand events, see how we bring visions to life.');
INSERT INTO content VALUES('gallery.categoriesLabel','Gallery categories');
INSERT INTO content VALUES('gallery.allCategory','All');
INSERT INTO content VALUES('gallery.empty','No cakes in this category yet — check back soon!');
INSERT INTO content VALUES('gallery.paginationLabel','Gallery pagination');
INSERT INTO content VALUES('gallery.previous','‹ Previous');
INSERT INTO content VALUES('gallery.next','Next ›');
INSERT INTO content VALUES('gallery.pageStatus','Page {page} of {pageCount} · {total} cakes');
INSERT INTO content VALUES('gallery.videoTitle','Watch the Craft');
INSERT INTO content VALUES('gallery.videoEyebrow','A closer look at the studio');
INSERT INTO content VALUES('gallery.videoDescription','See the details, textures, and finishing touches behind our edible art.');
INSERT INTO content VALUES('gallery.ctaText','Ready to create your own masterpiece?');
INSERT INTO content VALUES('gallery.ctaLabel','Start Your Custom Order');
INSERT INTO content VALUES('gallery.closeImage','Close');
INSERT INTO content VALUES('gallery.previousImage','Previous image');
INSERT INTO content VALUES('gallery.nextImage','Next image');
INSERT INTO content VALUES('gallery.closeVideo','Close video');
INSERT INTO content VALUES('gallery.previousVideo','Previous video');
INSERT INTO content VALUES('gallery.nextVideo','Next video');
CREATE TABLE event_types (
    id INTEGER PRIMARY KEY,
    label TEXT NOT NULL UNIQUE,
    sort INTEGER NOT NULL DEFAULT 0
  );
INSERT INTO event_types VALUES(1,'Wedding',0);
INSERT INTO event_types VALUES(2,'Birthday',1);
INSERT INTO event_types VALUES(3,'Anniversary',2);
INSERT INTO event_types VALUES(4,'Corporate',3);
INSERT INTO event_types VALUES(5,'Other',4);
CREATE TABLE social_links (
    id INTEGER PRIMARY KEY,
    label TEXT NOT NULL UNIQUE,
    href TEXT NOT NULL,
    icon TEXT NOT NULL,
    sort INTEGER NOT NULL DEFAULT 0,
    active INTEGER NOT NULL DEFAULT 1
  );
INSERT INTO social_links VALUES(1,'Instagram','https://www.instagram.com/marwacrazycakes/','instagram',0,1);
INSERT INTO social_links VALUES(2,'Facebook','https://www.facebook.com/marwacrazycakes','facebook',1,1);
INSERT INTO social_links VALUES(3,'TikTok','https://www.tiktok.com/@marwacrazycakes','tiktok',2,1);
INSERT INTO social_links VALUES(4,'X','https://x.com/marwacrazycakes','x',3,1);
CREATE TABLE app_themes (
    id INTEGER PRIMARY KEY,
    app_id TEXT NOT NULL UNIQUE,
    default_theme_id INTEGER NOT NULL,
    FOREIGN KEY (default_theme_id) REFERENCES themes(id)
  );
INSERT INTO app_themes VALUES(1,'web',1);
INSERT INTO app_themes VALUES(2,'android',2);
INSERT INTO app_themes VALUES(3,'ios',3);
CREATE INDEX idx_images_category ON images(category_id);
CREATE INDEX idx_videos_category ON videos(category_id);
COMMIT;
