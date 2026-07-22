const mongoose = require('mongoose');
require('dotenv').config();

async function run() {
  const uri = process.env.MONGODB_URI;
  const dbName = process.env.MONGODB_DB_NAME || 'taybeen';

  if (!uri) {
    console.error('MONGODB_URI is not set in env');
    process.exit(1);
  }

  console.log(`Connecting to DB: ${dbName}`);
  await mongoose.connect(uri, { dbName });

  try {
    const productsCollection = mongoose.connection.db.collection('products');
    const vendorsCollection = mongoose.connection.db.collection('vendors');

    const vendors = await vendorsCollection.find({}).toArray();
    console.log(`Found ${vendors.length} vendors.`);

    const suppliedProductIds = new Set();
    vendors.forEach(v => {
      if (Array.isArray(v.suppliedProductIds)) {
        v.suppliedProductIds.forEach(id => suppliedProductIds.add(id.toString()));
      }
    });

    console.log(`Supplied product IDs from vendors:`, Array.from(suppliedProductIds));

    const allProducts = await productsCollection.find({}).toArray();
    console.log(`Found ${allProducts.length} total products in database:`);

    for (const p of allProducts) {
      console.log(`- ID: ${p._id}, Name: "${p.name}", Price: ${p.price}, CostPrice: ${p.costPrice}, Stock: ${p.stock}, isVendorProduct: ${p.isVendorProduct}`);
    }

    // Update products that are in suppliedProductIds or have price === 0 & costPrice === 0 & no images (created via vendor modals)
    let updatedCount = 0;
    for (const p of allProducts) {
      const isSuppliedByVendor = suppliedProductIds.has(p._id.toString());
      const looksLikeVendorItem = (p.price === 0 || p.sellingPrice === 0) && (!p.images || p.images.length === 0);

      if ((isSuppliedByVendor || looksLikeVendorItem) && p.isVendorProduct !== true) {
        await productsCollection.updateOne(
          { _id: p._id },
          { $set: { isVendorProduct: true } }
        );
        console.log(`UPDATED product "${p.name}" (${p._id}) to isVendorProduct: true`);
        updatedCount++;
      }
    }

    console.log(`Finished updating ${updatedCount} products to isVendorProduct: true.`);
  } catch (err) {
    console.error('Error running script:', err);
  } finally {
    await mongoose.disconnect();
  }
}

run();
