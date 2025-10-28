require('dotenv').config();
const mongoose = require('mongoose');
const Reward = require('./models/Reward');

const MONGO_URI = process.env.MONGO_URI;

// Sample rewards to add
const sampleRewards = [
  {
    name: 'Amazon Voucher',
    description: '₹100 voucher for Amazon.in',
    cost: 1000,
    iconUrl: '🛍️'
  },
  {
    name: 'Flipkart Gift Card',
    description: '₹200 voucher for Flipkart',
    cost: 2000,
    iconUrl: '🎁'
  },
  {
    name: 'Swiggy Voucher',
    description: '₹150 food voucher for Swiggy',
    cost: 1500,
    iconUrl: '🍔'
  },
  {
    name: 'Netflix Subscription',
    description: '1 month Netflix Premium',
    cost: 5000,
    iconUrl: '🎬'
  },
  {
    name: 'Spotify Premium',
    description: '3 months Spotify Premium',
    cost: 3000,
    iconUrl: '🎵'
  },
  {
    name: 'Uber Credits',
    description: '₹300 Uber ride credits',
    cost: 2500,
    iconUrl: '🚗'
  },
  {
    name: 'Starbucks Voucher',
    description: '₹500 Starbucks gift card',
    cost: 4000,
    iconUrl: '☕'
  },
  {
    name: 'Book My Show',
    description: '₹250 movie voucher',
    cost: 2000,
    iconUrl: '🎭'
  },
  {
    name: 'Zomato Gold',
    description: '3 months Zomato Gold membership',
    cost: 6000,
    iconUrl: '🍕'
  },
  {
    name: 'Apple Gift Card',
    description: '₹1000 Apple Store gift card',
    cost: 10000,
    iconUrl: '🍎'
  }
];

async function seedRewards() {
  try {
    // Connect to MongoDB
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ MongoDB connected successfully');

    // Clear existing rewards (optional)
    console.log('\n🗑️  Clearing existing rewards...');
    await Reward.deleteMany({});
    console.log('✅ Existing rewards cleared');

    // Insert sample rewards
    console.log('\n📦 Adding sample rewards...');
    const insertedRewards = await Reward.insertMany(sampleRewards);
    console.log(`✅ Successfully added ${insertedRewards.length} rewards!\n`);

    // Display the rewards
    console.log('🎁 Rewards added:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    insertedRewards.forEach((reward, index) => {
      console.log(`${index + 1}. ${reward.iconUrl} ${reward.name}`);
      console.log(`   ${reward.description}`);
      console.log(`   Cost: ${reward.cost.toLocaleString()} points`);
      console.log('');
    });
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    // Close connection
    await mongoose.connection.close();
    console.log('\n✅ Database connection closed');
    console.log('🎉 All done! Check your Rewards tab in the app!\n');

  } catch (error) {
    console.error('❌ Error seeding rewards:', error);
    process.exit(1);
  }
}

// Run the seed function
seedRewards();
