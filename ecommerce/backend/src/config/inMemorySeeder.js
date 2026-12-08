const Category = require('../models/Category');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const Review = require('../models/Review');
const User = require('../models/User');
const mongoose = require('mongoose');

const categories = [
  { name: 'Electronics', slug: 'electronics', description: 'Gadgets, devices, and accessories', image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=500&auto=format&fit=crop&q=60' },
  { name: 'Fashion', slug: 'fashion', description: 'Apparel, footwear, and styling accessories', image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=500&auto=format&fit=crop&q=60' },
  { name: 'Home & Kitchen', slug: 'home-kitchen', description: 'Furniture, kitchenware, and home decor', image: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=500&auto=format&fit=crop&q=60' },
  { name: 'Fitness & Sports', slug: 'fitness-sports', description: 'Gym gear, sporting goods, and activewear', image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=500&auto=format&fit=crop&q=60' },
  { name: 'Groceries', slug: 'groceries', description: 'Fresh fruits, vegetables, snacks, and daily essentials', image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&auto=format&fit=crop&q=60' },
  { name: 'Skincare', slug: 'skincare', description: 'Creams, serums, sunscreens, and personal care products', image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=500&auto=format&fit=crop&q=60' },
  { name: 'Ornaments', slug: 'ornaments', description: 'Precious jewelry, necklaces, rings, and premium fashion accessories', image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=500&auto=format&fit=crop&q=60' },
  { name: 'Laptops', slug: 'laptops', description: 'High performance gaming, business, and daily laptops', image: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=500&auto=format&fit=crop&q=60' },
  { name: 'Mobiles', slug: 'mobiles', description: 'Latest smart phones, mobiles, and feature phones', image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&auto=format&fit=crop&q=60' },
];

const products = [
  // --- ELECTRONICS (12 items) ---
  {
    name: 'AeroBeat Wireless Headphones',
    description: 'Immersive sound with active noise cancellation, 40-hour battery life, and plush memory foam earcups.',
    price: 129.99, compareAtPrice: 199.99, categoryName: 'Electronics', stock: 25,
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['wireless', 'noise-cancelling', 'headphones', 'audio'],
    aiKeywords: ['premium sound quality', 'long battery life', 'noise isolation'],
    isFeatured: true, vendor: 'TechEdge Electronics',
  },
  {
    name: 'FitTrack Pro Smartwatch',
    description: 'Track your steps, heart rate, sleep quality, and active minutes with advanced GPS tracking and notifications.',
    price: 89.99, compareAtPrice: 119.99, categoryName: 'Electronics', stock: 50,
    images: [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['smartwatch', 'fitness-tracker', 'wearable', 'gps'],
    aiKeywords: ['heart rate monitor', 'sleep tracker', 'water resistant'],
    isFeatured: true, vendor: 'TechEdge Electronics',
  },
  {
    name: 'UltraView 4K Smart Projector',
    description: 'Projects up to 150 inches with native 4K UHD resolution, 2500 ANSI lumens, integrated Android TV, and Dolby Atmos.',
    price: 499.99, compareAtPrice: 699.99, categoryName: 'Electronics', stock: 20,
    images: [
      'https://images.unsplash.com/photo-1535016120720-40c646be5580?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1601944179066-29786cb9d32a?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['projector', '4k', 'home-theater', 'electronics', 'smart-tv'],
    aiKeywords: ['native 4K UHD', 'smart Android TV', 'bright ANSI lumens'],
    isFeatured: true, vendor: 'TechEdge Electronics',
  },
  {
    name: 'Mini Portable Bluetooth Speaker',
    description: 'Compact, waterproof Bluetooth speaker with rich bass, 12-hour playtime, and rugged design.',
    price: 24.99, compareAtPrice: 39.99, categoryName: 'Electronics', stock: 100,
    images: [
      'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1589003077984-894e133dabab?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1545454675-3531b543be5d?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['speaker', 'bluetooth', 'portable', 'audio'],
    aiKeywords: ['waterproof', 'compact design', 'rich bass'],
    isFeatured: true, vendor: 'TechEdge Electronics',
  },
  {
    name: 'Ergonomic Wireless Mouse',
    description: 'Silent click optical wireless mouse with adjustable DPI, comfortable ergonomic shape, and long battery life.',
    price: 14.99, compareAtPrice: 24.99, categoryName: 'Electronics', stock: 120,
    images: [
      'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['mouse', 'wireless', 'ergonomic', 'office'],
    aiKeywords: ['silent click', 'optical sensor', 'adjustable DPI'],
    isFeatured: false, vendor: 'TechEdge Electronics',
  },
  {
    name: 'Fast Charging Power Bank',
    description: '10000mAh high capacity portable power bank with dual USB ports and intelligent LED battery status display.',
    price: 19.99, compareAtPrice: 29.99, categoryName: 'Electronics', stock: 250,
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['powerbank', 'charger', 'battery', 'portable', 'electronics'],
    aiKeywords: ['dual USB output', 'LED power indicator', 'fast charging'],
    isFeatured: true, vendor: 'TechEdge Electronics',
  },
  {
    name: 'Flexible Desktop Phone Stand',
    description: 'Universal adjustable cell phone stand with non-slip silicone pads and stable weighted aluminum base.',
    price: 9.99, compareAtPrice: 15.99, categoryName: 'Electronics', stock: 300,
    images: [
      'https://images.unsplash.com/photo-1586105251261-72a756497a11?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1522125670776-3c7abb882bc2?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['phonestand', 'stand', 'holder', 'desk', 'electronics'],
    aiKeywords: ['adjustable angle', 'anti slip pads', 'weighted base'],
    isFeatured: false, vendor: 'TechEdge Electronics',
  },
  {
    name: 'Clip-on Lavalier Microphone',
    description: 'Professional grade omnidirectional lapel condenser microphone. Easily clips on shirt collar for clear vlogging.',
    price: 12.99, compareAtPrice: 22.99, categoryName: 'Electronics', stock: 140,
    images: [
      'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1487215078519-e21cc028cb29?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['microphone', 'lavalier', 'mic', 'audio', 'electronics'],
    aiKeywords: ['noise reduction', 'omnidirectional', 'hands-free mic'],
    isFeatured: false, vendor: 'TechEdge Electronics',
  },
  {
    name: 'RGB Backlit Gaming Mouse Pad',
    description: 'Large extended desk mat with 14 cool RGB lighting modes, smooth micro-textured cloth surface, and non-slip rubber base.',
    price: 18.50, compareAtPrice: 29.99, categoryName: 'Electronics', stock: 95,
    images: [
      'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1600861195091-690c92f1d2cc?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['mousepad', 'rgb', 'gaming', 'deskmat', 'electronics'],
    aiKeywords: ['waterproof surface', 'RGB backlight', 'extended size'],
    isFeatured: true, vendor: 'TechEdge Electronics',
  },
  {
    name: 'Bluetooth Beanie Hat',
    description: 'Soft knit warm beanie with built-in stereo speakers and microphone. Connects to phone via Bluetooth for hands-free calls.',
    price: 19.99, compareAtPrice: 29.99, categoryName: 'Electronics', stock: 80,
    images: [
      'https://images.unsplash.com/photo-1520975954732-35dd22299614?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1620987278429-ab178d6eb547?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1520975954732-35dd22299614?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['beanie', 'bluetooth', 'hat', 'audio', 'electronics'],
    aiKeywords: ['wireless speakers', 'warm knit material', 'built-in mic'],
    isFeatured: false, vendor: 'TechEdge Electronics',
  },
  {
    name: 'Desktop USB Fan',
    description: 'Compact 5-inch personal metal desk fan with high speed airflow, quiet operation, and USB plug-in connection.',
    price: 11.99, compareAtPrice: 19.99, categoryName: 'Electronics', stock: 120,
    images: [
      'https://images.unsplash.com/photo-1609220136736-443140cffec6?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1609220136736-443140cffec6?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['fan', 'usb', 'desk', 'cooler', 'electronics'],
    aiKeywords: ['quiet operation', 'adjustable angle', 'compact size'],
    isFeatured: false, vendor: 'TechEdge Electronics',
  },
  {
    name: 'LED Strip Lights RGB',
    description: '5-meter color changing flexible P-LED strip lights with remote control. Syncs with music rhythm for ambient room lighting.',
    price: 15.99, compareAtPrice: 25.00, categoryName: 'Electronics', stock: 150,
    images: [
      'https://images.unsplash.com/photo-1565814636199-ae8133055c1c?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1558002038-1055907df827?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['lights', 'led', 'rgb', 'ambient', 'electronics'],
    aiKeywords: ['music sync', 'remote controller', 'cuttable strip'],
    isFeatured: false, vendor: 'TechEdge Electronics',
  },

  // --- FASHION (12 items) ---
  {
    name: 'Classic Leather Moto Jacket',
    description: 'Handcrafted from soft sheepskin leather, featuring asymmetric front zipper closure, zippered cuffs, and classic lapel detailing.',
    price: 199.99, compareAtPrice: 299.99, categoryName: 'Fashion', stock: 12,
    images: [
      'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1521223890158-f9f7c3d5d504?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['leather', 'jacket', 'outerwear', 'classic'],
    aiKeywords: ['genuine leather', 'stylish outerwear', 'durable stitching'],
    isFeatured: true, vendor: 'StyleCraft Fashion',
  },
  {
    name: 'Apex Running Sneakers',
    description: 'Designed for ultimate comfort and durability, featuring a breathable mesh upper, cushioned midsoles, and high-traction rubber outsoles.',
    price: 75.00, compareAtPrice: 95.00, categoryName: 'Fashion', stock: 30,
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['sneakers', 'running', 'footwear', 'sports'],
    aiKeywords: ['cushioned sole', 'breathable mesh', 'athletic wear'],
    isFeatured: false, vendor: 'StyleCraft Fashion',
  },
  {
    name: 'Elite Cashmere Trench Coat',
    description: 'Woven from 100% pure Mongolian cashmere, this tailored overcoat offers unmatched softness, warmth, and refined drape.',
    price: 349.99, compareAtPrice: 499.99, categoryName: 'Fashion', stock: 10,
    images: [
      'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['coat', 'cashmere', 'outerwear', 'luxury', 'trench'],
    aiKeywords: ['pure cashmere', 'double breasted', 'warm luxury overcoat'],
    isFeatured: true, vendor: 'StyleCraft Fashion',
  },
  {
    name: 'Minimalist Slim Cardholder Wallet',
    description: 'Ultra-thin RFID blocking leather cardholder wallet. Features 6 card slots and a middle cash pocket.',
    price: 12.99, compareAtPrice: 19.99, categoryName: 'Fashion', stock: 150,
    images: [
      'https://images.unsplash.com/photo-1627123424574-724758594e93?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['wallet', 'leather', 'fashion', 'cardholder'],
    aiKeywords: ['RFID blocking', 'slim profile', 'genuine leather'],
    isFeatured: false, vendor: 'StyleCraft Fashion',
  },
  {
    name: 'Polarized Retro Sunglasses',
    description: 'Classic retro-style polarized sunglasses for men and women. Offers UV400 protection with a lightweight, durable frame.',
    price: 15.99, compareAtPrice: 25.99, categoryName: 'Fashion', stock: 80,
    images: [
      'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1577803645773-f96470509666?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['sunglasses', 'retro', 'fashion', 'eyewear'],
    aiKeywords: ['UV400 protection', 'polarized lenses', 'durable frame'],
    isFeatured: true, vendor: 'StyleCraft Fashion',
  },
  {
    name: 'Unisex Canvas Travel Backpack',
    description: 'Vintage styled heavy-duty canvas backpack with magnetic snap closures and padded inner sleeve fitting laptops.',
    price: 27.99, compareAtPrice: 39.99, categoryName: 'Fashion', stock: 85,
    images: [
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1509762774605-f07235a08f1f?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['backpack', 'bag', 'canvas', 'travel', 'fashion'],
    aiKeywords: ['laptop compartment', 'vintage design', 'water resistant'],
    isFeatured: true, vendor: 'StyleCraft Fashion',
  },
  {
    name: 'Surgical Steel Stud Earrings Set',
    description: 'Hypoallergenic surgical stainless steel stud earrings in assorted sizes (3mm to 8mm). Set of 6 pairs.',
    price: 11.99, compareAtPrice: 19.99, categoryName: 'Fashion', stock: 220,
    images: [
      'https://images.unsplash.com/photo-1635767798638-3e25273a8236?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['earrings', 'jewelry', 'studs', 'accessories', 'fashion'],
    aiKeywords: ['hypoallergenic', 'stud set', 'surgical steel'],
    isFeatured: false, vendor: 'StyleCraft Fashion',
  },
  {
    name: 'Soft Plaid Winter Scarf',
    description: 'Cozy, warm knitted plaid neck scarf featuring soft classic fringe ends. Perfect accessory for cold weather.',
    price: 14.99, compareAtPrice: 24.99, categoryName: 'Fashion', stock: 130,
    images: [
      'https://images.unsplash.com/photo-1584030373081-f37b7bb4fa8e?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1601924638867-3a6de6b7a500?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1584030373081-f37b7bb4fa8e?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['scarf', 'winter', 'knit', 'accessories', 'fashion'],
    aiKeywords: ['tartan check pattern', 'cozy warmth', 'fringed edge'],
    isFeatured: false, vendor: 'StyleCraft Fashion',
  },
  {
    name: 'Adjustable Mesh Trucker Hat',
    description: 'Classic trucker style baseball cap with breathable mesh back panels and adjustable snapback closure.',
    price: 8.99, compareAtPrice: 14.99, categoryName: 'Fashion', stock: 190,
    images: [
      'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1596455607563-ad6193f76b17?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['hat', 'cap', 'trucker', 'snapback', 'fashion'],
    aiKeywords: ['breathable mesh', 'adjustable snapback', 'sun shade'],
    isFeatured: false, vendor: 'StyleCraft Fashion',
  },
  {
    name: 'Casual Canvas Belt',
    description: 'Durable military style woven canvas web belt with quick-release metal buckle. Fully adjustable fit.',
    price: 8.99, compareAtPrice: 14.99, categoryName: 'Fashion', stock: 200,
    images: [
      'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['belt', 'canvas', 'waist', 'casual', 'fashion'],
    aiKeywords: ['quick release buckle', 'woven web strap', 'adjustable length'],
    isFeatured: false, vendor: 'StyleCraft Fashion',
  },
  {
    name: 'Cotton Crew Socks Set',
    description: 'Pack of 5 pairs of combed cotton crew socks. Features cushion sole support and elastic cuffs for all day wear.',
    price: 9.99, compareAtPrice: 15.99, categoryName: 'Fashion', stock: 300,
    images: [
      'https://images.unsplash.com/photo-1582966772680-860e372bb558?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1603252109303-2751441dd157?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1584030373081-f37b7bb4fa8e?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['socks', 'cotton', 'crew', 'hosiery', 'fashion'],
    aiKeywords: ['cushioned heel', 'combed cotton', 'elastic cuff support'],
    isFeatured: false, vendor: 'StyleCraft Fashion',
  },
  {
    name: 'Waterproof Rain Poncho',
    description: 'Reusable lightweight rain coat poncho with drawstring hood and side pocket. Highly packable, ideal for travel.',
    price: 12.99, compareAtPrice: 19.99, categoryName: 'Fashion', stock: 150,
    images: [
      'https://images.unsplash.com/photo-1508873699372-7aeab60b44ab?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['poncho', 'raincoat', 'waterproof', 'outerwear', 'fashion'],
    aiKeywords: ['drawstring hood', 'packable pouch', 'waterproof polyester'],
    isFeatured: false, vendor: 'StyleCraft Fashion',
  },

  // --- HOME & KITCHEN (12 items) ---
  {
    name: 'Precision Drip Coffee Maker',
    description: 'Brew cafe-quality drip coffee at home. Features programmable timer, 12-cup capacity, and automated self-clean function.',
    price: 59.99, compareAtPrice: 79.99, categoryName: 'Home & Kitchen', stock: 18,
    images: [
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['coffee-maker', 'appliance', 'kitchen', 'drip-brew'],
    aiKeywords: ['programmable clock', 'easy cleaning', 'hot plate control'],
    isFeatured: true, vendor: 'HomeGlow Appliances',
  },
  {
    name: 'Ergonomic Memory Foam Pillow',
    description: 'Contoured neck pillow designed to align the spine, reduce neck stiffness, and maximize sleep comfort.',
    price: 34.99, compareAtPrice: 49.99, categoryName: 'Home & Kitchen', stock: 40,
    images: [
      'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1616046229478-9901c5536a45?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['pillow', 'sleep', 'bedding', 'memory-foam'],
    aiKeywords: ['neck alignment', 'hypoallergenic cover', 'cooling gel'],
    isFeatured: false, vendor: 'HomeGlow Appliances',
  },
  {
    name: 'Vanguard Damascus Chef Knife',
    description: 'Handcrafted from 67 layers of Japanese VG-10 Damascus steel. Features a razor-sharp edge and G10 ergonomic handle.',
    price: 149.99, compareAtPrice: 199.99, categoryName: 'Home & Kitchen', stock: 15,
    images: [
      'https://images.unsplash.com/photo-1593618998160-e34014e67546?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1593618998160-e34014e67546?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['knife', 'chef-knife', 'kitchenware', 'damascus'],
    aiKeywords: ['Damascus steel', 'razor sharp', 'ergonomic G10 handle'],
    isFeatured: true, vendor: 'HomeGlow Appliances',
  },
  {
    name: 'Double-Wall Insulated Coffee Mug',
    description: 'Vacuum-insulated stainless steel travel coffee mug with a leakproof lid. Keeps drinks hot for 6 hours.',
    price: 16.99, compareAtPrice: 24.99, categoryName: 'Home & Kitchen', stock: 60,
    images: [
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1577937927133-66ef06acdf18?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1577937927133-66ef06acdf18?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['mug', 'coffee', 'insulated', 'kitchen'],
    aiKeywords: ['leakproof lid', 'stainless steel', 'hot and cold'],
    isFeatured: true, vendor: 'HomeGlow Appliances',
  },
  {
    name: 'Organic Bamboo Cutting Board Set',
    description: 'Set of 3 eco-friendly organic bamboo cutting boards. Built-in drip juice grooves, easy to clean.',
    price: 21.99, compareAtPrice: 34.99, categoryName: 'Home & Kitchen', stock: 45,
    images: [
      'https://images.unsplash.com/photo-1606787366850-de6330128bfc?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1606787366850-de6330128bfc?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['cutting-board', 'bamboo', 'kitchen', 'organic'],
    aiKeywords: ['juice grooves', 'easy grip', 'set of 3'],
    isFeatured: false, vendor: 'HomeGlow Appliances',
  },
  {
    name: 'Mini Handheld Milk Frother',
    description: 'Battery-operated electric drink mixer and foam maker. Whisks milk into rich creamy lather.',
    price: 7.99, compareAtPrice: 12.99, categoryName: 'Home & Kitchen', stock: 400,
    images: [
      'https://images.unsplash.com/photo-1578314675249-a6910f80cc4e?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1534080564583-6be75777b70a?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1578314675249-a6910f80cc4e?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['frother', 'mixer', 'coffee', 'kitchen', 'appliance'],
    aiKeywords: ['electric whisk', 'creamy froth', 'easy cleaning'],
    isFeatured: false, vendor: 'HomeGlow Appliances',
  },
  {
    name: 'Automatic Gravity Pepper Grinder',
    description: 'Electric pepper mill grinder with adjustable coarseness. Activates automatically when tilted upside down.',
    price: 15.99, compareAtPrice: 24.99, categoryName: 'Home & Kitchen', stock: 110,
    images: [
      'https://images.unsplash.com/photo-1588854337236-6889d631faa8?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1608686207856-001b95cf60ca?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1590794056226-79ef3a8147e1?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['grinder', 'mill', 'pepper', 'salt', 'kitchen'],
    aiKeywords: ['gravity sensor', 'ceramic core', 'adjustable coarseness'],
    isFeatured: true, vendor: 'HomeGlow Appliances',
  },
  {
    name: 'Eco produce bags set',
    description: 'Set of 12 washable, reusable mesh produce drawstring bags. Replaces plastic grocery store bags.',
    price: 9.99, compareAtPrice: 16.99, categoryName: 'Home & Kitchen', stock: 250,
    images: [
      'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['producebags', 'mesh', 'kitchen', 'storage', 'eco'],
    aiKeywords: ['zero waste', 'washable mesh', 'drawstring closure'],
    isFeatured: false, vendor: 'HomeGlow Appliances',
  },
  {
    name: 'Scented Soy Wax Candle Set',
    description: 'Aromatherapy soy candle set of 4 popular fragrances in decorative tins: Lavender, Lemon, Rose, and Vanilla.',
    price: 18.99, compareAtPrice: 27.99, categoryName: 'Home & Kitchen', stock: 160,
    images: [
      'https://images.unsplash.com/photo-1603006905003-be475563bc59?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1603006905003-be475563bc59?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1603006905003-be475563bc59?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['candle', 'scented', 'aromatherapy', 'gift', 'kitchen'],
    aiKeywords: ['soy wax', 'essential oils', 'long burn time'],
    isFeatured: true, vendor: 'HomeGlow Appliances',
  },
  {
    name: 'Silicone Baking Mat Set',
    description: 'Set of 2 non-stick food grade silicone baking sheet liners. Heat resistant up to 480°F, reusable and eco-friendly.',
    price: 13.99, compareAtPrice: 21.99, categoryName: 'Home & Kitchen', stock: 180,
    images: [
      'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1591871937573-74dbba515c4c?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['baking', 'silicone', 'sheet', 'kitchenware', 'kitchen'],
    aiKeywords: ['food grade silicone', 'non stick baking', 'oven safe'],
    isFeatured: false, vendor: 'HomeGlow Appliances',
  },
  {
    name: 'Stainless Steel Reusable Straws',
    description: 'Set of 8 premium food-grade stainless steel drinking straws (4 bent + 4 straight) with 2 cleaning brushes.',
    price: 6.99, compareAtPrice: 11.99, categoryName: 'Home & Kitchen', stock: 500,
    images: [
      'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['straws', 'metal', 'reusable', 'kitchen', 'eco'],
    aiKeywords: ['food grade steel', 'reusable straws', 'cleaning brush'],
    isFeatured: false, vendor: 'HomeGlow Appliances',
  },
  {
    name: 'Magnetic Fridge Whiteboard',
    description: 'Magnetic dry erase weekly calendar planner whiteboard. Sticks firmly to refrigerators for family tasks organization.',
    price: 10.99, compareAtPrice: 16.99, categoryName: 'Home & Kitchen', stock: 110,
    images: [
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['whiteboard', 'magnetic', 'calendar', 'planner', 'kitchen'],
    aiKeywords: ['dry erase markers', 'magnetic back sheet', 'weekly planner board'],
    isFeatured: false, vendor: 'HomeGlow Appliances',
  },

  // --- FITNESS & SPORTS (12 items) ---
  {
    name: 'Premium Grip Yoga Mat',
    description: 'Eco-friendly, non-slip 6mm yoga mat with alignment lines. Provides comfortable cushioning.',
    price: 45.00, compareAtPrice: 60.00, categoryName: 'Fitness & Sports', stock: 35,
    images: [
      'https://images.unsplash.com/photo-1592432678016-e910b452f9a2?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['yoga', 'mat', 'fitness', 'pilates'],
    aiKeywords: ['non-slip texture', 'eco friendly material', 'alignment markers'],
    isFeatured: false, vendor: 'ApexFit Gear',
  },
  {
    name: 'Adjustable Dumbbell Set (Pair)',
    description: 'Compact dumbbell set adjusting from 5 lbs to 52.5 lbs each with a simple dial turn. Replaces 15 pairs.',
    price: 249.99, compareAtPrice: 349.99, categoryName: 'Fitness & Sports', stock: 8,
    images: [
      'https://images.unsplash.com/photo-1638536532686-d610adfc8e5c?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['dumbbells', 'strength-training', 'weights', 'gym'],
    aiKeywords: ['space-saving', 'dial weight adjustment', 'heavy duty steel'],
    isFeatured: true, vendor: 'ApexFit Gear',
  },
  {
    name: 'HydroFlow Smart Hydration Tracker',
    description: 'Stay perfectly hydrated. Features automated glowing reminder ring and Bluetooth sync to health apps.',
    price: 39.99, compareAtPrice: 49.99, categoryName: 'Fitness & Sports', stock: 40,
    images: [
      'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['water-bottle', 'smart', 'hydration', 'fitness', 'iot'],
    aiKeywords: ['Bluetooth health sync', 'vacuum insulated', 'hydration alerts'],
    isFeatured: true, vendor: 'ApexFit Gear',
  },
  {
    name: 'Resistance Loop Exercise Bands Set',
    description: 'Set of 5 premium natural latex resistance bands with varying tension levels. Perfect for yoga.',
    price: 10.99, compareAtPrice: 18.99, categoryName: 'Fitness & Sports', stock: 200,
    images: [
      'https://images.unsplash.com/photo-1598289431512-b97b0917affc?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['resistance-bands', 'fitness', 'exercise', 'workout'],
    aiKeywords: ['natural latex', '5 resistance levels', 'carrying pouch'],
    isFeatured: false, vendor: 'ApexFit Gear',
  },
  {
    name: 'Adjustable Speed Jump Rope',
    description: 'Tangle-free, adjustable length speed jump rope with foam handles and smooth ball bearings.',
    price: 8.99, compareAtPrice: 14.99, categoryName: 'Fitness & Sports', stock: 175,
    images: [
      'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1599058917212-d750089bc07e?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['jump-rope', 'fitness', 'sports', 'cardio'],
    aiKeywords: ['tangle free', 'ball bearings', 'adjustable length'],
    isFeatured: true, vendor: 'ApexFit Gear',
  },
  {
    name: 'Foam Roller for Muscle Massage',
    description: 'High density foam roller with dual grid trigger point zones. Excels at deep tissue muscle massage.',
    price: 16.50, compareAtPrice: 25.00, categoryName: 'Fitness & Sports', stock: 180,
    images: [
      'https://images.unsplash.com/photo-1600881333168-2ef49b341f30?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1518310383802-640c2de311b2?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1600881333168-2ef49b341f30?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['foamroller', 'massage', 'recovery', 'fitness', 'sports'],
    aiKeywords: ['trigger point grid', 'back pain relief', 'high density foam'],
    isFeatured: false, vendor: 'ApexFit Gear',
  },
  {
    name: 'Non-Slip Sweat Wicking Headbands',
    description: 'Set of 3 athletic elastic hair bands. Lightweight, moisture wicking fabric stops sweat from dripping.',
    price: 7.99, compareAtPrice: 12.99, categoryName: 'Fitness & Sports', stock: 310,
    images: [
      'https://images.unsplash.com/photo-1518310383802-640c2de311b2?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1594882645126-14020914d58d?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1594882645126-14020914d58d?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['headband', 'sweatband', 'fitness', 'running', 'sports'],
    aiKeywords: ['moisture wicking', 'breathable elastic', 'unisex fit'],
    isFeatured: false, vendor: 'ApexFit Gear',
  },
  {
    name: 'Hand Grip Strengthener Pack',
    description: 'Set of 2 adjustable resistance hand squeezer grippers. Strengthens fingers, wrists, and forearms.',
    price: 9.99, compareAtPrice: 16.99, categoryName: 'Fitness & Sports', stock: 240,
    images: [
      'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1599058917212-d750089bc07e?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['grip', 'strengthener', 'wrist', 'fitness', 'sports'],
    aiKeywords: ['adjustable dial', 'ergonomic handle', 'counter springs'],
    isFeatured: false, vendor: 'ApexFit Gear',
  },
  {
    name: 'Running Waist Pack Belt',
    description: 'Ultra slim reflective runners fanny pack belt. Holds phones, keys, and cards safely with water-resistant zipper.',
    price: 11.99, compareAtPrice: 18.99, categoryName: 'Fitness & Sports', stock: 210,
    images: [
      'https://images.unsplash.com/photo-1594882645126-14020914d58d?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1530541930197-ff16ac917b0e?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1530541930197-ff16ac917b0e?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['waistpack', 'belt', 'running', 'pocket', 'sports'],
    aiKeywords: ['reflective safety strip', 'water resistant pouch', 'adjustable buckle'],
    isFeatured: true, vendor: 'ApexFit Gear',
  },
  {
    name: 'Hand Grip Squeeze Balls',
    description: 'Pack of 3 color-coded egg-shaped physical therapy squeeze balls for finger and grip strengthening.',
    price: 6.99, compareAtPrice: 10.99, categoryName: 'Fitness & Sports', stock: 250,
    images: [
      'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1600881333168-2ef49b341f30?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['squeeze', 'therapy', 'stress', 'gym', 'sports'],
    aiKeywords: ['resistance levels', 'stress relief balls', 'medical grade TPE'],
    isFeatured: false, vendor: 'ApexFit Gear',
  },
  {
    name: 'Cooling Towel for Sports',
    description: 'Instantly cool mesh sports towel. Hyper-evaporative breathable fabric chills down to keep you refreshed.',
    price: 8.99, compareAtPrice: 14.99, categoryName: 'Fitness & Sports', stock: 350,
    images: [
      'https://images.unsplash.com/photo-1594882645126-14020914d58d?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1530541930197-ff16ac917b0e?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1594882645126-14020914d58d?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['towel', 'cooling', 'workout', 'sweat', 'sports'],
    aiKeywords: ['instant cooling effect', 'microfiber mesh', 'sun protection UPF 50'],
    isFeatured: false, vendor: 'ApexFit Gear',
  },
  {
    name: 'Waterproof Phone Armband',
    description: 'Running athletic cell phone armband. Fits smartphones up to 6.7 inches. Features dynamic touch key control screen.',
    price: 11.99, compareAtPrice: 18.99, categoryName: 'Fitness & Sports', stock: 210,
    images: [
      'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1599058917212-d750089bc07e?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['armband', 'running', 'phoneholder', 'gym', 'sports'],
    aiKeywords: ['key slot pocket', 'neoprene material', 'sensitive touchscreen'],
    isFeatured: false, vendor: 'ApexFit Gear',
  },

  // --- GROCERIES (12 items) ---
  {
    name: 'Premium Organic Almonds',
    description: '100% natural, raw organic almonds. Nutrient-dense, rich in healthy fats and protein. Great for snacking.',
    price: 14.99, compareAtPrice: 19.99, categoryName: 'Groceries', stock: 120,
    images: [
      'https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1553456558-aff63285bdd1?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['almonds', 'nuts', 'snack', 'organic', 'groceries'],
    aiKeywords: ['raw almonds', 'gluten free', 'healthy snacks'],
    isFeatured: true, vendor: 'FreshNatures',
  },
  {
    name: 'Extra Virgin Olive Oil',
    description: 'Cold-pressed extra virgin olive oil from premium Mediterranean olives. Perfect for salads and cooking.',
    price: 18.50, compareAtPrice: 24.99, categoryName: 'Groceries', stock: 90,
    images: [
      'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1471193945509-9ad0617afabf?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['oliveoil', 'cooking', 'oil', 'mediterranean', 'groceries'],
    aiKeywords: ['cold pressed', 'extra virgin', 'heart healthy'],
    isFeatured: false, vendor: 'FreshNatures',
  },
  {
    name: 'Organic Whole Wheat Pasta',
    description: 'Nutritious organic stone-ground whole wheat penne pasta. High fiber, vegan, and quick cooking.',
    price: 3.99, compareAtPrice: 5.99, categoryName: 'Groceries', stock: 200,
    images: [
      'https://images.unsplash.com/photo-1551462147-ff29053bfc14?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['pasta', 'penne', 'wheat', 'organic', 'groceries'],
    aiKeywords: ['high fiber', 'organic semolina', 'non GMO pasta'],
    isFeatured: false, vendor: 'FreshNatures',
  },
  {
    name: 'Natural Blossom Honey',
    description: '100% raw, unfiltered mountain forest wildflower blossom honey. Rich amber color with floral sweetness.',
    price: 7.99, compareAtPrice: 11.99, categoryName: 'Groceries', stock: 110,
    images: [
      'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1471193945509-9ad0617afabf?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['honey', 'raw', 'natural', 'sweetener', 'groceries'],
    aiKeywords: ['unfiltered honey', 'raw wildflower', 'natural sweetener'],
    isFeatured: true, vendor: 'FreshNatures',
  },
  {
    name: 'Roasted Salted Pistachios',
    description: 'Wonderful premium dry-roasted pistachios lightly seasoned with sea salt. Easy open split shells.',
    price: 12.50, compareAtPrice: 16.99, categoryName: 'Groceries', stock: 150,
    images: [
      'https://images.unsplash.com/photo-1553456558-aff63285bdd1?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['pistachios', 'nuts', 'snack', 'roasted', 'groceries'],
    aiKeywords: ['lightly salted', 'california grown', 'good source protein'],
    isFeatured: false, vendor: 'FreshNatures',
  },
  {
    name: 'Premium Basmati Rice',
    description: 'Long grain, aromatic aged Indian basmati rice. Fluffy texture, sweet aroma, perfect for biryanis.',
    price: 9.99, compareAtPrice: 14.99, categoryName: 'Groceries', stock: 130,
    images: [
      'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['rice', 'basmati', 'grains', 'aged', 'groceries'],
    aiKeywords: ['long grain rice', 'fluffy texture', 'naturally aged'],
    isFeatured: false, vendor: 'FreshNatures',
  },
  {
    name: 'Organic Green Tea Bags',
    description: 'Traditional Japanese sencha organic green tea bags. Smooth earthy notes with rich antioxidants.',
    price: 5.49, compareAtPrice: 8.99, categoryName: 'Groceries', stock: 350,
    images: [
      'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1597481499750-3e6b22637e12?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['tea', 'greentea', 'organic', 'beverage', 'groceries'],
    aiKeywords: ['sencha leaf', 'rich antioxidants', 'unbleached tea bags'],
    isFeatured: false, vendor: 'FreshNatures',
  },
  {
    name: 'Dark Chocolate Oats Bar',
    description: 'Crunchy granola oats bar dipped in dark rich Belgian chocolate. Healthy energy bar for busy days.',
    price: 6.99, compareAtPrice: 9.99, categoryName: 'Groceries', stock: 280,
    images: [
      'https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1553456558-aff63285bdd1?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['granola', 'chocolate', 'snackbar', 'energy', 'groceries'],
    aiKeywords: ['dark chocolate', 'whole grain oats', 'no artificial flavors'],
    isFeatured: false, vendor: 'FreshNatures',
  },
  {
    name: 'Himalayan Pink Rock Salt',
    description: 'Pure, mineral-rich hand-harvested pink rock salt crystals from deep Himalayan range. Fine grain.',
    price: 4.99, compareAtPrice: 7.99, categoryName: 'Groceries', stock: 420,
    images: [
      'https://images.unsplash.com/photo-1590794056226-79ef3a8147e1?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1590794056226-79ef3a8147e1?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['salt', 'pinksalt', 'minerals', 'seasoning', 'groceries'],
    aiKeywords: ['hand harvested', '84 trace minerals', 'unrefined salt'],
    isFeatured: false, vendor: 'FreshNatures',
  },
  {
    name: 'Gluten-Free Rolled Oats',
    description: '100% whole grain gluten free old-fashioned rolled oats. Ideal for warm oatmeal breakfast bowls.',
    price: 5.99, compareAtPrice: 8.99, categoryName: 'Groceries', stock: 190,
    images: [
      'https://images.unsplash.com/photo-1586444248902-2f64eddc13df?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['oats', 'oatmeal', 'glutenfree', 'breakfast', 'groceries'],
    aiKeywords: ['old fashioned', 'high fiber', 'certified gluten free'],
    isFeatured: false, vendor: 'FreshNatures',
  },
  {
    name: 'Organic Peanut Butter',
    description: 'Creamy dry-roasted peanut butter made with a pinch of sea salt. No hydrogenated palm oils.',
    price: 6.50, compareAtPrice: 9.99, categoryName: 'Groceries', stock: 160,
    images: [
      'https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1553456558-aff63285bdd1?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['peanutbutter', 'creamy', 'organic', 'spread', 'groceries'],
    aiKeywords: ['dry roasted peanuts', 'high protein', 'zero added sugar'],
    isFeatured: false, vendor: 'FreshNatures',
  },
  {
    name: 'Sparkling Lemon Water Pack',
    description: 'Refreshing sugar-free lemon flavored carbonated mineral water. Zero calories. Pack of 6 slim cans.',
    price: 8.99, compareAtPrice: 12.99, categoryName: 'Groceries', stock: 140,
    images: [
      'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1597481499750-3e6b22637e12?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['soda', 'sparkling', 'lemon', 'beverage', 'groceries'],
    aiKeywords: ['natural fruit essence', 'zero calories', 'mineral carbonated'],
    isFeatured: false, vendor: 'FreshNatures',
  },

  // --- SKINCARE (12 items) ---
  {
    name: 'Hydrating Hyaluronic Serum',
    description: 'Intense hydrating face serum enriched with Hyaluronic Acid and Vitamin B5. Locks in moisture.',
    price: 22.00, compareAtPrice: 32.00, categoryName: 'Skincare', stock: 110,
    images: [
      'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['serum', 'hyaluronic', 'moisturizer', 'facial', 'skincare'],
    aiKeywords: ['vitamin B5', 'plumping effect', 'deep hydration'],
    isFeatured: true, vendor: 'PureGlow Skincare',
  },
  {
    name: 'Mineral SPF 50 Sunscreen',
    description: 'Broad-spectrum SPF 50 mineral face sunscreen. Non-greasy, water-resistant formula with zinc oxide.',
    price: 16.99, compareAtPrice: 24.99, categoryName: 'Skincare', stock: 150,
    images: [
      'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['sunscreen', 'spf50', 'mineral', 'sunprotection', 'skincare'],
    aiKeywords: ['zinc oxide', 'broad spectrum', 'non greasy formula'],
    isFeatured: false, vendor: 'PureGlow Skincare',
  },
  {
    name: 'Vitamin C Brightening Cream',
    description: 'Daily facial moisturizer infused with active Vitamin C and Niacinamide. Evens out skin tone and boosts radiance.',
    price: 18.99, compareAtPrice: 26.99, categoryName: 'Skincare', stock: 95,
    images: [
      'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['cream', 'vitaminc', 'brightening', 'moisturizer', 'skincare'],
    aiKeywords: ['anti aging glow', 'niacinamide formula', 'uv spots repair'],
    isFeatured: true, vendor: 'PureGlow Skincare',
  },
  {
    name: 'Gentle Foaming Cleanser',
    description: 'pH balanced daily foaming cleanser with Chamomile extracts. Removes impurities without stripping natural skin barrier.',
    price: 12.50, compareAtPrice: 18.99, categoryName: 'Skincare', stock: 170,
    images: [
      'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['cleanser', 'foaming', 'wash', 'gentle', 'skincare'],
    aiKeywords: ['sensitive skin safe', 'chamomile extract', 'deep pore cleaning'],
    isFeatured: false, vendor: 'PureGlow Skincare',
  },
  {
    name: 'Aloe Vera Soothing Gel',
    description: '99% pure organic cold pressed aloe vera gel. Rapidly calms sunburn, razor bumps, dry itching skin, non-sticky.',
    price: 9.99, compareAtPrice: 14.99, categoryName: 'Skincare', stock: 210,
    images: [
      'https://images.unsplash.com/photo-1567894340315-735d7c361db0?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['aloevera', 'gel', 'soothing', 'organic', 'skincare'],
    aiKeywords: ['cold pressed aloe', 'sunburn repair gel', 'hydrating moisturizer'],
    isFeatured: false, vendor: 'PureGlow Skincare',
  },
  {
    name: 'Retinol Night Repair Cream',
    description: 'Advanced anti aging retinol night moisturizer. Fades fine lines and regenerates cells overnight.',
    price: 24.99, compareAtPrice: 36.00, categoryName: 'Skincare', stock: 75,
    images: [
      'https://images.unsplash.com/photo-1617897903246-719242758050?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['retinol', 'cream', 'nightcream', 'antiaging', 'skincare'],
    aiKeywords: ['active retinol 1%', 'overnight repair', 'wrinkles reduction'],
    isFeatured: false, vendor: 'PureGlow Skincare',
  },
  {
    name: 'Organic Lip Balm Pack',
    description: 'Set of 4 soothing organic lip balms: Mint, Honey, Pomegranate, and Vanilla. Deeply conditions chapped lips.',
    price: 6.99, compareAtPrice: 9.99, categoryName: 'Skincare', stock: 320,
    images: [
      'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['lipbalm', 'beeswax', 'organic', 'lipcare', 'skincare'],
    aiKeywords: ['shea butter base', 'cracked lips repair', 'organic beeswax'],
    isFeatured: false, vendor: 'PureGlow Skincare',
  },
  {
    name: 'Exfoliating Coffee Scrub',
    description: 'Energizing facial and body scrub with organic coffee grounds, coconut oil, and sugar. Gently polishes dead skin.',
    price: 14.99, compareAtPrice: 22.00, categoryName: 'Skincare', stock: 130,
    images: [
      'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['scrub', 'coffee', 'exfoliator', 'body', 'skincare'],
    aiKeywords: ['caffeine cell boost', 'coconut oil smoothing', 'natural exfoliator'],
    isFeatured: false, vendor: 'PureGlow Skincare',
  },
  {
    name: 'Dead Sea Mud Mask',
    description: 'Clarifying mineral mud mask. Minimizes pores, absorbs excess oils, and detoxifies complexion.',
    price: 17.50, compareAtPrice: 25.00, categoryName: 'Skincare', stock: 85,
    images: [
      'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['mask', 'mudmask', 'porecare', 'clarifying', 'skincare'],
    aiKeywords: ['dead sea minerals', 'pore tightening', 'oily acne control'],
    isFeatured: false, vendor: 'PureGlow Skincare',
  },
  {
    name: 'Rose Water Facial Toner',
    description: '100% organic steam-distilled Moroccan rose water. Refreshes makeup, hydrates, and balances pH levels.',
    price: 11.99, compareAtPrice: 17.99, categoryName: 'Skincare', stock: 160,
    images: [
      'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['rosewater', 'toner', 'facialmist', 'organic', 'skincare'],
    aiKeywords: ['steam distilled rose', 'natural toner mist', 'skin balancing pH'],
    isFeatured: false, vendor: 'PureGlow Skincare',
  },
  {
    name: 'Niacinamide Balance Serum',
    description: '10% Niacinamide and 1% Zinc PCA serum. Controls sebum production, reduces redness, and refines pores.',
    price: 19.99, compareAtPrice: 29.00, categoryName: 'Skincare', stock: 120,
    images: [
      'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['serum', 'niacinamide', 'acne', 'porecare', 'skincare'],
    aiKeywords: ['10% niacinamide', 'zinc PCA sebum control', 'redness soothing'],
    isFeatured: false, vendor: 'PureGlow Skincare',
  },
  {
    name: 'Ultra-Rich Hand Cream',
    description: 'Deeply moisturizing hand cream with Shea butter and lavender oil. Hydrates dry knuckles without residue.',
    price: 8.99, compareAtPrice: 13.99, categoryName: 'Skincare', stock: 240,
    images: [
      'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['handcream', 'sheabutter', 'lavender', 'moisturizer', 'skincare'],
    aiKeywords: ['fast absorbing', 'organic shea butter', 'soothing lavender scent'],
    isFeatured: false, vendor: 'PureGlow Skincare',
  },

  // --- ORNAMENTS (12 items) ---
  {
    name: '18K Gold Plated Heart Pendant',
    description: 'Exquisite 18K gold plated heart pendant necklace. Timeless classic design on adjustable chain.',
    price: 35.00, compareAtPrice: 49.99, categoryName: 'Ornaments', stock: 65,
    images: [
      'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['necklace', 'pendant', 'gold', 'jewelry', 'ornaments'],
    aiKeywords: ['18k gold plated', 'heart necklace', 'sterling silver chain'],
    isFeatured: true, vendor: 'LuxoGems',
  },
  {
    name: 'Classic Silver Cuff Bracelet',
    description: 'Minimalist sterling silver adjustable cuff bracelet. Smooth, polished finish. Suitable for any occasion.',
    price: 28.00, compareAtPrice: 38.00, categoryName: 'Ornaments', stock: 80,
    images: [
      'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['bracelet', 'cuff', 'silver', 'jewelry', 'ornaments'],
    aiKeywords: ['925 sterling silver', 'minimalist bracelet', 'adjustable cuff'],
    isFeatured: false, vendor: 'LuxoGems',
  },
  {
    name: 'Sterling Silver Hoop Earrings',
    description: 'Classic lightweight 925 sterling silver thin click-down loop hoop earrings. Easy lock, hypoallergenic.',
    price: 19.99, compareAtPrice: 29.99, categoryName: 'Ornaments', stock: 150,
    images: [
      'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['hoops', 'earrings', 'silver', 'jewelry', 'ornaments'],
    aiKeywords: ['925 silver hoops', 'lightweight wear', 'hypoallergenic post'],
    isFeatured: true, vendor: 'LuxoGems',
  },
  {
    name: 'Rose Gold Floral Ring',
    description: 'Intricately designed floral crown ring plated in 14K rose gold. Features tiny cubic zirconia stones.',
    price: 24.99, compareAtPrice: 35.00, categoryName: 'Ornaments', stock: 95,
    images: [
      'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['ring', 'rosegold', 'flower', 'jewelry', 'ornaments'],
    aiKeywords: ['flower crown ring', 'rose gold plate', 'sparkling cubic zirconia'],
    isFeatured: false, vendor: 'LuxoGems',
  },
  {
    name: 'Minimalist Chain Anklet',
    description: 'Chic, delicate double-layered cable chain anklet. Sterling silver with tiny polished beads.',
    price: 12.99, compareAtPrice: 18.99, categoryName: 'Ornaments', stock: 180,
    images: [
      'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['anklet', 'chain', 'silver', 'accessories', 'ornaments'],
    aiKeywords: ['sterling silver anklet', 'double layer cable', 'summer beach wear'],
    isFeatured: false, vendor: 'LuxoGems',
  },
  {
    name: 'Crystal Chandelier Earrings',
    description: 'Drop teardrop crystal chandelier earrings. Plated in white gold, perfect for bridal or evening wear.',
    price: 27.99, compareAtPrice: 39.99, categoryName: 'Ornaments', stock: 50,
    images: [
      'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['chandelier', 'earrings', 'crystals', 'wedding', 'ornaments'],
    aiKeywords: ['teardrop crystals', 'wedding jewelry', 'hypoallergenic alloy'],
    isFeatured: false, vendor: 'LuxoGems',
  },
  {
    name: 'Handcrafted Leather Bracelet',
    description: 'Unisex multi-strand wrap braided genuine leather bracelet. Features magnetic alloy clasp.',
    price: 15.00, compareAtPrice: 22.50, categoryName: 'Ornaments', stock: 120,
    images: [
      'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['bracelet', 'leather', 'unisex', 'braided', 'ornaments'],
    aiKeywords: ['genuine leather wrap', 'braided multi strands', 'strong magnetic clasp'],
    isFeatured: false, vendor: 'LuxoGems',
  },
  {
    name: 'Gold Plated Chain Necklace',
    description: 'Premium paperclip link layering chain necklace. Plated in heavy 18K yellow gold, secure lobster claw.',
    price: 29.99, compareAtPrice: 44.99, categoryName: 'Ornaments', stock: 70,
    images: [
      'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['necklace', 'paperclip', 'gold', 'layering', 'ornaments'],
    aiKeywords: ['paperclip chain', '18k gold layered', 'lobster clasp lock'],
    isFeatured: false, vendor: 'LuxoGems',
  },
  {
    name: 'Vintage Opal Brooch',
    description: 'Antique Victorian styled oval synthetic fire-opal lapel pin brooch, detailed bronze border.',
    price: 18.90, compareAtPrice: 28.00, categoryName: 'Ornaments', stock: 40,
    images: [
      'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['brooch', 'pin', 'vintage', 'opal', 'ornaments'],
    aiKeywords: ['oval fire opal', 'victorian lapel pin', 'bronze frame detailing'],
    isFeatured: false, vendor: 'LuxoGems',
  },
  {
    name: 'Gemstone Birthstone Ring',
    description: 'Simple sterling silver stackable ring featuring a round cut simulated blue sapphire gemstone.',
    price: 22.00, compareAtPrice: 32.00, categoryName: 'Ornaments', stock: 85,
    images: [
      'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['ring', 'birthstone', 'sapphire', 'stackable', 'ornaments'],
    aiKeywords: ['blue sapphire stone', 'stackable silver band', 'round cut gems'],
    isFeatured: false, vendor: 'LuxoGems',
  },
  {
    name: 'Initial Letter Pendant',
    description: 'Charming round coin necklace engraved with initials alphabet letter. Heavy sterling silver construction.',
    price: 14.99, compareAtPrice: 21.99, categoryName: 'Ornaments', stock: 110,
    images: [
      'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['necklace', 'engraved', 'pendant', 'silver', 'ornaments'],
    aiKeywords: ['round coin pendant', 'initial alphabet coin', 'polished silver chain'],
    isFeatured: false, vendor: 'LuxoGems',
  },
  {
    name: 'Stackable Beaded Bracelets',
    description: 'Set of 4 elastic beaded stretch bracelets made with natural imperial jasper stones and gold accents.',
    price: 13.50, compareAtPrice: 19.99, categoryName: 'Ornaments', stock: 130,
    images: [
      'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['bracelet', 'beads', 'jasper', 'stretch', 'ornaments'],
    aiKeywords: ['natural jasper beads', 'elastic stretch set', 'bohemian stacked style'],
    isFeatured: false, vendor: 'LuxoGems',
  },

  // --- LAPTOPS (12 items) ---
  {
    name: 'Apex Pro 14 Laptop',
    description: 'Fast, high-performance 14-inch thin laptop. Powered by Intel Core i7, 16GB RAM, and 512GB NVMe SSD.',
    price: 799.00, compareAtPrice: 999.00, categoryName: 'Laptops', stock: 25,
    images: [
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['laptop', 'notebook', 'pc', 'intel', 'laptops'],
    aiKeywords: ['intel core i7', '16gb ram', '512gb ssd', '14 inch screen'],
    isFeatured: true, vendor: 'NexTech Systems',
  },
  {
    name: 'ZetaBook Air Thin Laptop',
    description: 'Super-lightweight 13.3-inch laptop with stunning Retina display. Powered by energy-efficient octa-core chip.',
    price: 649.00, compareAtPrice: 799.00, categoryName: 'Laptops', stock: 35,
    images: [
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['laptop', 'notebook', 'ultrabook', 'retina', 'laptops'],
    aiKeywords: ['retina display', '8gb ram', 'long battery life', 'aluminum body'],
    isFeatured: false, vendor: 'NexTech Systems',
  },
  {
    name: 'Spectre Pro 13 Ultrafast',
    description: 'Premium business ultrabook. Core i7 processor, 16GB RAM, 1TB lightning fast SSD, tactile backlit keyboard.',
    price: 899.00, compareAtPrice: 1099.00, categoryName: 'Laptops', stock: 20,
    images: [
      'https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['ultrabook', 'business', 'corei7', 'laptops'],
    aiKeywords: ['1tb fast ssd', 'tactile backlit key', 'business premium case'],
    isFeatured: true, vendor: 'NexTech Systems',
  },
  {
    name: 'SwiftBook Eco Core',
    description: 'Eco-friendly recycled aluminum laptop. Ryzen 5 processor, 8GB RAM, 256GB SSD, long-lasting battery life.',
    price: 499.00, compareAtPrice: 599.00, categoryName: 'Laptops', stock: 45,
    images: [
      'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['ryzen', 'eco', 'student', 'laptops'],
    aiKeywords: ['ryzen 5 processor', 'recycled aluminum', 'long-life battery'],
    isFeatured: false, vendor: 'NexTech Systems',
  },
  {
    name: 'Zenith 15 Gaming Beast',
    description: 'High end gaming laptop. Nvidia RTX 4060 GPU, AMD Ryzen 9, 32GB RAM, 1TB SSD, 165Hz IPS display.',
    price: 1199.00, compareAtPrice: 1499.00, categoryName: 'Laptops', stock: 12,
    images: [
      'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['gaming', 'rtx4060', 'high-refresh', 'laptops'],
    aiKeywords: ['nvidia rtx 4060', '165hz display', 'ryzen 9 octa'],
    isFeatured: true, vendor: 'NexTech Systems',
  },
  {
    name: 'FlexBook 2-in-1 Touch',
    description: 'Convertible touchscreen laptop with digital active stylus pen included. 360° hinges, Intel Core i5.',
    price: 579.00, compareAtPrice: 699.00, categoryName: 'Laptops', stock: 30,
    images: [
      'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['touchscreen', 'stylus', 'convertible', 'laptops'],
    aiKeywords: ['360 hinge rotate', 'active stylus pen', 'touch display ips'],
    isFeatured: false, vendor: 'NexTech Systems',
  },
  {
    name: 'Chromic Book Elite',
    description: 'Sleek, lightweight security laptop running Chrome OS. Extremely fast boot times, perfect for cloud work.',
    price: 299.00, compareAtPrice: 379.00, categoryName: 'Laptops', stock: 50,
    images: [
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['chromebook', 'cloud', 'school', 'laptops'],
    aiKeywords: ['chrome OS', 'rapid start', 'spill resistant key'],
    isFeatured: false, vendor: 'NexTech Systems',
  },
  {
    name: 'StreamBook 11 Student',
    description: 'Compact 11-inch budget laptop for elementary learning. Sturdy plastic cover, Windows 11 Home S-mode.',
    price: 249.00, compareAtPrice: 329.00, categoryName: 'Laptops', stock: 60,
    images: [
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['budget', 'student', 'school', 'laptops'],
    aiKeywords: ['windows 11 S', 'rugged bumper shell', '11 inch compact size'],
    isFeatured: false, vendor: 'NexTech Systems',
  },
  {
    name: 'Vanguard Business Pro',
    description: 'Rugged business workhorse. Mil-spec drop tested casing, TPM 2.0 security chip, fingerprint login reader.',
    price: 749.00, compareAtPrice: 929.00, categoryName: 'Laptops', stock: 22,
    images: [
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['business', 'tpm', 'fingerprint', 'laptops'],
    aiKeywords: ['mil-spec grade', 'tpm security chip', 'fingerprint scanner'],
    isFeatured: false, vendor: 'NexTech Systems',
  },
  {
    name: 'Titan 17 Workstation',
    description: 'Desktop replacement powerhouse. Core i9 processor, RTX 4080 graphics, 64GB DDR5 RAM, 2TB storage.',
    price: 1399.00, compareAtPrice: 1799.00, categoryName: 'Laptops', stock: 8,
    images: [
      'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['workstation', 'rtx4080', 'heavy-duty', 'laptops'],
    aiKeywords: ['intel core i9', 'nvidia rtx 4080', '64gb ddr5 ram'],
    isFeatured: false, vendor: 'NexTech Systems',
  },
  {
    name: 'DualScreen Ultra Laptop',
    description: 'Innovative dual-screen notebook. Features folding screen keyboard and second digital touch display bar.',
    price: 999.00, compareAtPrice: 1299.00, categoryName: 'Laptops', stock: 15,
    images: [
      'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['dualscreen', 'designer', 'oled', 'laptops'],
    aiKeywords: ['dual oled panel', 'second digital bar', 'creative workspace design'],
    isFeatured: false, vendor: 'NexTech Systems',
  },
  {
    name: 'CarbonAir Zero Laptop',
    description: 'Feather-light carbon fiber ultrabook. Weighs under 2 lbs. Premium magnesium alloy internal framing.',
    price: 699.00, compareAtPrice: 849.00, categoryName: 'Laptops', stock: 18,
    images: [
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['lightweight', 'carbon-fiber', 'magnesium', 'laptops'],
    aiKeywords: ['carbon fiber weave', 'weighs under 2lbs', 'magnesium structural framework'],
    isFeatured: false, vendor: 'NexTech Systems',
  },

  // --- MOBILES (12 items) ---
  {
    name: 'Galaxy Neo 5G Smartphone',
    description: 'Powerful 5G mobile phone featuring a 6.5" 120Hz Super AMOLED display and triple camera system.',
    price: 299.00, compareAtPrice: 399.00, categoryName: 'Mobiles', stock: 50,
    images: [
      'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['mobile', 'phone', 'smartphone', '5g', 'mobiles'],
    aiKeywords: ['5G connection', '120Hz amoled', 'triple camera system'],
    isFeatured: true, vendor: 'NexTech Systems',
  },
  {
    name: 'iPhone SE Premium Model',
    description: 'Compact 4.7-inch iPhone featuring the powerful A15 Bionic chip and Touch ID.',
    price: 349.00, compareAtPrice: 429.00, categoryName: 'Mobiles', stock: 40,
    images: [
      'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1556656793-08538906a9f8?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1565630916779-e303be97b6f5?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['iphone', 'apple', 'mobile', 'phone', 'mobiles'],
    aiKeywords: ['A15 bionic', 'touch ID', 'retina HD screen', 'portrait mode'],
    isFeatured: false, vendor: 'NexTech Systems',
  },
  {
    name: 'PixelLite A-Series 5G',
    description: 'Google Pixel core performance. Clean Android OS, superior night camera mode, 24 hour battery.',
    price: 279.00, compareAtPrice: 349.00, categoryName: 'Mobiles', stock: 55,
    images: [
      'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['pixel', 'google', 'clean-android', 'mobiles'],
    aiKeywords: ['stock android firmware', 'night sight photo', 'adaptive smart battery'],
    isFeatured: true, vendor: 'NexTech Systems',
  },
  {
    name: 'Nova Pro Max Flagship',
    description: 'Premium flagship. 200MP zoom camera, Snapdragon Gen 3 chip, quad curved display panel, titanium frame.',
    price: 699.00, compareAtPrice: 899.00, categoryName: 'Mobiles', stock: 15,
    images: [
      'https://images.unsplash.com/photo-1573148195900-7845dcb9b127?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1523206489230-c012c64b2b48?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['flagship', '200mp', 'titanium', 'mobiles'],
    aiKeywords: ['200mp super zoom', 'snapdragon gen 3', 'titanium shell outer'],
    isFeatured: true, vendor: 'NexTech Systems',
  },
  {
    name: 'Vibe Z Flip Smart',
    description: 'Clamshell pocket-folding smartphone. 6.9 inch flexible OLED screen, second widgets display cover.',
    price: 599.00, compareAtPrice: 749.00, categoryName: 'Mobiles', stock: 20,
    images: [
      'https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['folding', 'clamshell', 'flip', 'mobiles'],
    aiKeywords: ['folding flexible screen', 'widgets cover screen', 'zero gap hinge'],
    isFeatured: false, vendor: 'NexTech Systems',
  },
  {
    name: 'Zenith Entry Smart',
    description: 'Affordable entry smartphone. 5000mAh battery, 6.4 inch screen, face unlock, 4GB RAM, expandable memory.',
    price: 129.00, compareAtPrice: 169.00, categoryName: 'Mobiles', stock: 90,
    images: [
      'https://images.unsplash.com/photo-1585399000684-d2f72660f092?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1585399000684-d2f72660f092?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['entry', 'budget', 'battery-king', 'mobiles'],
    aiKeywords: ['5000mah huge cell', 'face unlock sensor', 'expandable card slot'],
    isFeatured: false, vendor: 'NexTech Systems',
  },
  {
    name: 'Titan Rugged Tough Phone',
    description: 'IP68 waterproof dustproof phone. Heavy duty armor case, drop proof up to 6 feet, built-in bright flashlight.',
    price: 249.00, compareAtPrice: 329.00, categoryName: 'Mobiles', stock: 35,
    images: [
      'https://images.unsplash.com/photo-1546054454-aa26e2b734c7?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1569336415962-a4bd9f69cd83?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1546054454-aa26e2b734c7?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['rugged', 'waterproof', 'dropproof', 'mobiles'],
    aiKeywords: ['ip68 rated seals', 'heavy armor bumper', 'ultra flash beam'],
    isFeatured: false, vendor: 'NexTech Systems',
  },
  {
    name: 'Aero Slim Fast Charge',
    description: 'Thin smartphone shell. 120W charging refills battery to full in 18 minutes, quad sound audio speakers.',
    price: 199.00, compareAtPrice: 249.00, categoryName: 'Mobiles', stock: 45,
    images: [
      'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['fastcharge', 'slim', 'stereo', 'mobiles'],
    aiKeywords: ['120W rapid charge', 'ultra slim profile', 'quad stereo drivers'],
    isFeatured: false, vendor: 'NexTech Systems',
  },
  {
    name: 'Pure Cam DSLR Phone',
    description: 'Dedicated to mobile photography. 1-inch sensor lens camera, mechanical adjustable aperture, raw capture.',
    price: 449.00, compareAtPrice: 549.00, categoryName: 'Mobiles', stock: 18,
    images: [
      'https://images.unsplash.com/photo-1616348436168-de43ad0db179?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1583573636246-18cb2246697f?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['photography', 'camera-phone', 'raw', 'mobiles'],
    aiKeywords: ['1 inch image sensor', 'variable iris control', 'professional raw shoot'],
    isFeatured: false, vendor: 'NexTech Systems',
  },
  {
    name: 'Focus Play Gamer Mobile',
    description: 'Dedicated gaming phone. Side shoulder trigger buttons, active liquid heat dissipation fan inside.',
    price: 399.00, compareAtPrice: 499.00, categoryName: 'Mobiles', stock: 24,
    images: [
      'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['gamer', 'triggers', 'cooling', 'mobiles'],
    aiKeywords: ['physical triggers side', 'internal cooling fan', '144Hz screen drive'],
    isFeatured: false, vendor: 'NexTech Systems',
  },
  {
    name: 'Mini Pocket Smart',
    description: 'Miniature 3.5 inch mini screen smartphone. Full Android OS support, super small, pocket convenience.',
    price: 159.00, compareAtPrice: 199.00, categoryName: 'Mobiles', stock: 32,
    images: [
      'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1585399000684-d2f72660f092?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['mini', 'pocket', 'small', 'mobiles'],
    aiKeywords: ['3.5 inch pocket fit', 'fully operational OS', 'lightweight dual sim'],
    isFeatured: false, vendor: 'NexTech Systems',
  },
  {
    name: 'Core basic keypad phone',
    description: 'Nostalgic keypad basic cellular phone. Battery lasts 2 weeks on standby. Built-in retro snake game.',
    price: 49.00, compareAtPrice: 79.00, categoryName: 'Mobiles', stock: 120,
    images: [
      'https://images.unsplash.com/photo-1523206489230-c012c64b2b48?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1569336415962-a4bd9f69cd83?w=600&auto=format&fit=crop&q=80'
    ],
    tags: ['basic', 'keypad', 'retro', 'snake', 'mobiles'],
    aiKeywords: ['2 weeks standby charge', 'sturdy buttons tactile', 'classic arcade games'],
    isFeatured: false, vendor: 'NexTech Systems',
  }
];

const coupons = [
  { code: 'SAVE10', discountType: 'percentage', discountAmount: 10, expiryDate: new Date('2027-12-31'), isActive: true },
  { code: 'WELCOME20', discountType: 'fixed', discountAmount: 20, expiryDate: new Date('2027-12-31'), isActive: true },
];

const seedInMemoryDB = async () => {
  try {
    const categoryCount = await Category.countDocuments();
    if (categoryCount > 0) {
      console.log('Database already has data. Skipping seeding.');
      return;
    }

    console.log('Seeding initial data into in-memory database...');
    const createdCategories = await Category.insertMany(categories);
    
    const productsToSeed = products.map((prod) => {
      const dbCat = createdCategories.find((c) => c.name === prod.categoryName);
      if (!dbCat) throw new Error(`Category ${prod.categoryName} not found!`);
      const { categoryName, ...rest } = prod;
      return { ...rest, category: dbCat._id };
    });
    const createdProducts = await Product.insertMany(productsToSeed);
    
    await Coupon.insertMany(coupons);

    const adminId = new mongoose.Types.ObjectId();
    const reviews = [
      {
        product: createdProducts[0]._id,
        user: adminId,
        userName: 'Alex Johnson',
        rating: 5,
        comment: 'Absolutely amazing sound! The active noise cancellation blocks out everything and the battery life is incredible. Worth every penny.',
        sentiment: 'positive'
      },
      {
        product: createdProducts[0]._id,
        user: adminId,
        userName: 'Sarah Miller',
        rating: 2,
        comment: 'Sound is okay, but they feel very tight on my ears. Had a headache after wearing them for just an hour. Returning them.',
        sentiment: 'negative'
      },
      {
        product: createdProducts[1]._id,
        user: adminId,
        userName: 'David K.',
        rating: 4,
        comment: 'Great features for tracking sleep and workouts. Notifications work perfectly. The screen is a bit hard to read in bright sunlight though.',
        sentiment: 'neutral'
      }
    ];

    await Review.insertMany(reviews);

    for (const prod of createdProducts) {
      await Review.getAverageRating(prod._id);
    }

    // Seed Demo & User Accounts
    const usersToSeed = [
      {
        name: 'Demo Admin',
        email: 'admin@example.com',
        password: 'admin123',
        role: 'admin',
        isVerified: true
      },
      {
        name: 'Demo Customer',
        email: 'customer@example.com',
        password: 'customer123',
        role: 'customer',
        isVerified: true
      },
      {
        name: 'Raju Kolanupaka',
        email: 'rajukolanupaka677@gmail.com',
        password: 'customer123',
        role: 'customer',
        isVerified: true
      }
    ];

    for (const u of usersToSeed) {
      await User.create(u);
    }

    console.log('In-memory database and demo users successfully seeded!');
  } catch (error) {
    console.error(`In-Memory Seeding Error: ${error.message}`);
  }
};

module.exports = seedInMemoryDB;
