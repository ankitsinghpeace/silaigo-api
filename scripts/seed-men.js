require('dotenv').config();
const mongoose = require('mongoose');
const { v2: cloudinary } = require('cloudinary');
const { v4: uuidv4 } = require('uuid');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

const uri =
  'mongodb+srv://' +
  encodeURIComponent(process.env.MONGO_USER) +
  ':' +
  encodeURIComponent(process.env.MONGO_PASSWORD) +
  '@' +
  process.env.MONGO_HOST +
  '/' +
  process.env.MONGO_DB +
  '?retryWrites=true&w=majority';

// ---------- helpers ----------
const svgPlaceholder = (text, bg = '#1f2937', fg = '#ffffff') => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${bg}"/><stop offset="1" stop-color="#374151"/>
  </linearGradient></defs>
  <rect width="800" height="600" fill="url(#g)"/>
  <text x="400" y="300" font-family="Arial, sans-serif" font-size="52" font-weight="bold" fill="${fg}" text-anchor="middle">${text}</text>
  <text x="400" y="360" font-family="Arial, sans-serif" font-size="26" fill="#9ca3af" text-anchor="middle">SilaiGo</text>
</svg>`;
  return 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64');
};

const uploadImage = async (text, folder, name) => {
  const res = await cloudinary.uploader.upload(svgPlaceholder(text), {
    folder,
    public_id: `${name}_${uuidv4().slice(0, 8)}`,
    resource_type: 'image',
    overwrite: false,
    unique_filename: true,
  });
  return res.secure_url;
};

// ---------- data ----------
const MEN_CATEGORIES = [
  {
    id: 13,
    rank: 10,
    name: "Men's Shirts",
    description:
      "Custom-stitched men's shirts tailored to your exact measurements — formal, casual and party styles with premium fabrics and clean finishing.",
    styles: [
      'Formal Shirt',
      'Casual Shirt',
      'Party Shirt',
      'Linen Shirt',
      'Denim Shirt',
    ],
  },
  {
    id: 14,
    rank: 11,
    name: "Men's Trousers",
    description:
      "Tailored men's trousers and pants — formal, casual, chinos and jeans stitched to your fit with precision tapering and premium finishes.",
    styles: [
      'Formal Trousers',
      'Casual Trousers',
      'Chinos',
      'Jeans',
      'Cargo Trousers',
    ],
  },
  {
    id: 15,
    rank: 12,
    name: "Men's Suits",
    description:
      'Bespoke men\'s suits for weddings, receptions and formal occasions — two-piece and three-piece sets tailored with expert structure and finishing.',
    styles: [
      'Two-Piece Suit',
      'Three-Piece Suit',
      'Tuxedo',
      'Blazer Suit',
      'Wedding Suit',
    ],
  },
  {
    id: 16,
    rank: 13,
    name: "Men's Kurtas",
    description:
      'Custom men\'s kurtas and ethnic wear — short, long, Pathani and Angrakha styles stitched in cotton, silk and festive fabrics.',
    styles: [
      'Short Kurta',
      'Long Kurta',
      'Pathani Suit',
      'Angrakha',
      'Dhoti Kurta',
    ],
  },
  {
    id: 17,
    rank: 14,
    name: "Men's Blazers",
    description:
      'Custom men\'s blazers for every occasion — single and double breasted cuts, casual and party styles tailored to a sharp modern fit.',
    styles: [
      'Single Breasted Blazer',
      'Double Breasted Blazer',
      'Tuxedo Blazer',
      'Casual Blazer',
      'Party Blazer',
    ],
  },
];

// customizationType -> categories it applies to (by category numeric id)
const MEN_TYPES = [
  {
    type: 'Collar Type',
    rank: 4,
    appliesTo: [13, 15, 16, 17],
    options: [
      ['Spread Collar', 'Basic', 0, 0],
      ['Button-Down Collar', 'Basic', 0, 0],
      ['Mandarin Collar', 'Basic', 50, 80],
      ['Camp Collar', 'Intermediate', 50, 80],
      ['Wing Collar', 'Advanced', 100, 150],
    ],
  },
  {
    type: 'Cuff Type',
    rank: 5,
    appliesTo: [13, 15, 17],
    options: [
      ['Single Button Cuff', 'Basic', 0, 0],
      ['Double Button Cuff', 'Basic', 0, 0],
      ['French Cuff', 'Intermediate', 80, 120],
      ['Casual Roll Cuff', 'Basic', 0, 0],
      ['Link Cuff', 'Advanced', 100, 150],
    ],
  },
  {
    type: 'Fit Type',
    rank: 6,
    appliesTo: [13, 15, 16, 17],
    options: [
      ['Regular Fit', 'Basic', 0, 0],
      ['Slim Fit', 'Basic', 50, 80],
      ['Relaxed Fit', 'Basic', 50, 80],
      ['Tailored Fit', 'Intermediate', 100, 150],
      ['Oversized Fit', 'Basic', 0, 0],
    ],
  },
  {
    type: 'Lapel Style',
    rank: 7,
    appliesTo: [15, 17],
    options: [
      ['Notch Lapel', 'Basic', 0, 0],
      ['Peak Lapel', 'Intermediate', 80, 120],
      ['Shawl Lapel', 'Advanced', 100, 150],
      ['No Lapel', 'Basic', 0, 0],
    ],
  },
  {
    type: 'Trouser Rise',
    rank: 8,
    appliesTo: [14],
    options: [
      ['Mid Rise', 'Basic', 0, 0],
      ['High Rise', 'Basic', 30, 50],
      ['Low Rise', 'Basic', 30, 50],
    ],
  },
  {
    type: 'Trouser Fit',
    rank: 9,
    appliesTo: [14],
    options: [
      ['Slim Taper', 'Basic', 50, 80],
      ['Regular Straight', 'Basic', 0, 0],
      ['Relaxed Fit', 'Basic', 50, 80],
      ['Tapered', 'Intermediate', 80, 120],
      ['Wide Leg', 'Intermediate', 80, 120],
    ],
  },
];

// ---------- main ----------
(async () => {
  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  const categoriesCol = db.collection('categories');
  const subCol = db.collection('sub_categories');
  const custCol = db.collection('customizations');
  const mapCol = db.collection('customization_options_mapping');

  // skip if already seeded
  const existing = await categoriesCol.countDocuments({ audience: 'men' });
  if (existing > 0) {
    console.log(`Men's categories already exist (${existing}), skipping seed.`);
    await mongoose.disconnect();
    return;
  }

  const createdCategories = {};

  // 1. categories + images
  for (const cat of MEN_CATEGORIES) {
    const slug = cat.name.replace(/['’]/g, '').replace(/\s+/g, '-').toLowerCase();
    const [imageUrl, mImageUrl] = await Promise.all([
      uploadImage(cat.name, 'category', slug),
      uploadImage(cat.name, 'category', `${slug}-mobile`),
    ]);

    const doc = {
      name: cat.name,
      isActive: true,
      isVisibleOnHomePage: false,
      imageUrl,
      mImageUrl,
      coverImageUrl: '',
      audience: 'men',
      description: cat.description,
      id: cat.id,
      rank: cat.rank,
      options: [],
      data: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const res = await categoriesCol.insertOne(doc);
    createdCategories[cat.id] = { catId: res.insertedId, subIds: [] };
    console.log(`category: ${cat.name} (_id=${res.insertedId})`);
  }

  // 2. subcategories
  const styleImageCache = {};
  for (const cat of MEN_CATEGORIES) {
    const catImage = (await categoriesCol.findOne({ id: cat.id })).imageUrl;
    const styles = cat.styles.map((name, i) => ({
      name,
      image: catImage,
      description: `${name} — custom stitched for men, tailored to your measurements.`,
      keyAttributes: [],
      price: 0,
      discountedPrice: 0,
      label: null,
      rank: i + 1,
      _id: new mongoose.Types.ObjectId(),
    }));

    const doc = {
      categoryId: cat.id,
      id: cat.id,
      SubCategories: styles,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const res = await subCol.insertOne(doc);
    createdCategories[cat.id].subIds = styles.map((s) => s._id);
    console.log(`subcategories: ${cat.name} (${styles.length} styles)`);
  }

  // 3. customization types
  let optionNum = 100;
  const typeDocs = {};
  for (const t of MEN_TYPES) {
    const options = t.options.map(([title, complexity, price, discountedPrice]) => ({
      _id: new mongoose.Types.ObjectId(),
      id: optionNum++,
      title,
      complexity,
      price,
      discountedPrice,
    }));
    const res = await custCol.insertOne({
      type: t.type,
      options,
      rank: t.rank,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    typeDocs[t.type] = {
      _id: res.insertedId,
      optionIds: options.map((o) => String(o._id)),
    };
    console.log(`customization type: ${t.type} (${options.length} options)`);
  }

  // 4. mappings
  let mapCount = 0;
  for (const t of MEN_TYPES) {
    for (const catId of t.appliesTo) {
      const cat = createdCategories[catId];
      await mapCol.insertOne({
        customizationType: t.type,
        optionIds: typeDocs[t.type].optionIds,
        subCategoryIds: cat.subIds.map(String),
        categoryId: String(cat.catId),
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      mapCount++;
    }
  }
  console.log(`mappings created: ${mapCount}`);

  await mongoose.disconnect();
  console.log('DONE');
})().catch(async (e) => {
  console.error('SEED FAILED:', e);
  await mongoose.disconnect();
  process.exit(1);
});
