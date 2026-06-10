import '../config/dns.js';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import slugify from 'slugify';

// Models
import User from '../models/User.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import Cart from '../models/Cart.js';
import Wishlist from '../models/Wishlist.js';
import Order from '../models/Order.js';
import Review from '../models/Review.js';

dotenv.config();

const seedData = async () => {
  try {
    console.log('Connecting to database for seeding...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to Database.');

    // 1. Clean Database
    console.log('Cleaning existing data...');
    await User.deleteMany({});
    await Category.deleteMany({});
    await Product.deleteMany({});
    await Coupon.deleteMany({});
    await Cart.deleteMany({});
    await Wishlist.deleteMany({});
    await Order.deleteMany({});
    await Review.deleteMany({});
    console.log('Database cleaned.');

    // 2. Seed Users
    console.log('Seeding Users...');
    const adminUser = await User.create({
      name: 'Candy Admin',
      email: 'admin@candythrift.com',
      password: 'adminpassword123',
      role: 'admin',
      phone: '+2348011223344',
      address: {
        street: '123 Candy Lane',
        city: 'Lagos',
        state: 'Lagos',
        postalCode: '100001',
        country: 'Nigeria'
      },
      isVerified: true
    });

    const customerUser = await User.create({
      name: 'John Thrift',
      email: 'customer@candythrift.com',
      password: 'customerpassword123',
      role: 'customer',
      phone: '+2348099887766',
      address: {
        street: '456 Vintage Ave',
        city: 'Ikeja',
        state: 'Lagos',
        postalCode: '100011',
        country: 'Nigeria'
      },
      isVerified: true
    });

    console.log(`Users seeded: Admin (${adminUser.email}), Customer (${customerUser.email})`);

    // 3. Seed Categories
    console.log('Seeding Categories...');
    const categoriesData = [
      { name: 'Vintage Jackets & Coats', image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500' },
      { name: 'Denim & Pants', image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=500' },
      { name: 'Knitwear & Sweaters', image: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=500' },
      { name: 'Graphic Tees & Hoodies', image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=500' },
      { name: 'Accessories & Shoes', image: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=500' }
    ];

    const categories = [];
    for (const cat of categoriesData) {
      const slug = slugify(cat.name, { lower: true });
      const newCat = await Category.create({ name: cat.name, slug, image: cat.image });
      categories.push(newCat);
    }
    console.log(`${categories.length} Categories seeded.`);

    // 4. Seed Products
    console.log('Seeding Products...');
    const productsData = [
      {
        name: 'Vintage Oversized Corduroy Jacket',
        description: 'Classic 90s vintage corduroy jacket in rich mustard brown. Warm inner lining, oversized boxy fit, and perfect retro vibes. Each piece is handpicked, washed, and pre-loved.',
        category: categories[0]._id,
        price: 18000,
        discountPrice: 15000,
        stock: 3,
        images: [
          'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500'
        ],
        featured: true,
        variants: [
          { name: 'Size', options: ['S', 'M', 'L'] }
        ]
      },
      {
        name: "Retro Levi's 501 High-Waist Denim",
        description: "Authentic pre-loved Levi's 501 classic straight-leg denim jeans. Durable vintage cotton, beautifully faded vintage wash, flattering high-rise waist.",
        category: categories[1]._id,
        price: 22000,
        discountPrice: 0,
        stock: 5,
        images: [
          'https://images.unsplash.com/photo-1542272604-787c3835535d?w=500'
        ],
        featured: true,
        variants: [
          { name: 'Waist Size', options: ['28', '30', '32', '34'] }
        ]
      },
      {
        name: 'Chunky Pastel Knit Sweater',
        description: 'Super soft, hand-knit vintage sweater in gorgeous pastel blocks. Cozy turtleneck style, premium loose knit weave, perfect for layering during chilly days.',
        category: categories[2]._id,
        price: 15000,
        discountPrice: 12000,
        stock: 4,
        images: [
          'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=500'
        ],
        featured: true,
        variants: [
          { name: 'Size', options: ['M', 'L'] }
        ]
      },
      {
        name: 'Vintage 90s Hard Rock Graphic Tee',
        description: 'Single-stitch vintage Graphic Tee from the 90s. Soft washed cotton feel, distressed vintage print, classic retro streetwear boxy fit.',
        category: categories[3]._id,
        price: 10000,
        discountPrice: 8500,
        stock: 8,
        images: [
          'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=500'
        ],
        featured: true,
        variants: [
          { name: 'Size', options: ['M', 'L', 'XL'] }
        ]
      },
      {
        name: 'Distressed Streetwear Fleece Hoodie',
        description: 'Thrifted heavy-blend streetwear hoodie with custom distressing details on the cuffs and hem. Extra cozy oversized fit with fleece lining.',
        category: categories[3]._id,
        price: 16500,
        discountPrice: 0,
        stock: 10,
        images: [
          'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=500'
        ],
        featured: false,
        variants: [
          { name: 'Size', options: ['S', 'M', 'L', 'XL'] }
        ]
      },
      {
        name: 'Retro Corduroy Baker Boy Cap',
        description: 'Stylish corduroy baker boy cap in candy pink. A perfect vintage headwear accessory to complete your thrifted style statement.',
        category: categories[4]._id,
        price: 7000,
        discountPrice: 5500,
        stock: 6,
        images: [
          'https://images.unsplash.com/photo-1534215754734-18e55d13ce35?w=500'
        ],
        featured: false,
        variants: [
          { name: 'Color', options: ['Pink', 'Navy', 'Brown'] }
        ]
      },
      {
        name: 'Classic Leather Trench Coat',
        description: 'Stunning 100% genuine vintage leather trench coat in deep chocolate brown. Double-breasted button closure, waist tie belt, and silky inner lining. A timeless thrift treasure.',
        category: categories[0]._id,
        price: 45000,
        discountPrice: 42000,
        stock: 2,
        images: [
          'https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=500'
        ],
        featured: true,
        variants: [
          { name: 'Size', options: ['M', 'L'] }
        ]
      },
      {
        name: 'Vintage Unisex Checked Flannel',
        description: 'Soft pre-loved cotton flannel button-down shirt in red and black checkerboard. Relaxed fit, perfect for wearing open over a graphic tee.',
        category: categories[3]._id,
        price: 9500,
        discountPrice: 0,
        stock: 12,
        images: [
          'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=500'
        ],
        featured: false,
        variants: [
          { name: 'Size', options: ['S', 'M', 'L', 'XL'] }
        ]
      }
    ];

    for (const prod of productsData) {
      const slug = slugify(prod.name, { lower: true });
      await Product.create({ ...prod, slug });
    }
    console.log(`${productsData.length} Products seeded.`);

    // 5. Seed Coupons
    console.log('Seeding Coupons...');
    const couponsData = [
      {
        code: 'WELCOME10',
        discountType: 'percentage',
        discountValue: 10,
        expiryDate: new Date('2027-12-31'),
        usageLimit: 100,
        active: true
      },
      {
        code: 'CANDY5000',
        discountType: 'fixed',
        discountValue: 5000,
        expiryDate: new Date('2027-12-31'),
        usageLimit: 50,
        active: true
      }
    ];

    for (const coup of couponsData) {
      await Coupon.create(coup);
    }
    console.log(`${couponsData.length} Coupons seeded.`);

    console.log('Database Seeding Completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error(`Seeding error: ${error.message}`);
    process.exit(1);
  }
};

seedData();
