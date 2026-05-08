require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const Ticket = require('../models/Ticket');
const tickets = require('./ticketData');

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  await Ticket.deleteMany({});
  console.log('Cleared existing tickets');

  await Ticket.insertMany(tickets);
  console.log(`Seeded ${tickets.length} tickets`);

  await mongoose.disconnect();
  console.log('Done');
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
