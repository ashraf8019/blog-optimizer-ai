/**
 * Add Test Data Script
 * Populates database with sample articles for testing
 */

const Article = require('./models/Article');
const connectDB = require('./config/database');
require('dotenv').config();

const testArticles = [
  {
    title: "Getting Started with Node.js and Express",
    content: "Node.js is a powerful JavaScript runtime that allows you to build scalable server-side applications. Express is a minimal and flexible Node.js web application framework that provides a robust set of features for web and mobile applications.",
    author: "Sarah Johnson",
    url: "https://example.com/nodejs-express-guide",
    publishedDate: new Date("2024-01-15"),
    imageUrl: "https://via.placeholder.com/800x400/4299E1/ffffff?text=Node.js+%26+Express"
  },
  {
    title: "Understanding MongoDB and NoSQL Databases",
    content: "MongoDB is a document-oriented NoSQL database that stores data in flexible, JSON-like documents. It's designed for scalability and high performance, making it perfect for modern web applications.",
    author: "Michael Chen",
    url: "https://example.com/mongodb-guide",
    publishedDate: new Date("2024-02-10"),
    imageUrl: "https://via.placeholder.com/800x400/48BB78/ffffff?text=MongoDB"
  },
  {
    title: "Building RESTful APIs with Best Practices",
    content: "REST (Representational State Transfer) is an architectural style for designing networked applications. Learn the best practices for creating clean, maintainable, and scalable RESTful APIs.",
    author: "Emily Rodriguez",
    url: "https://example.com/restful-api-guide",
    publishedDate: new Date("2024-03-05"),
    imageUrl: "https://via.placeholder.com/800x400/ED8936/ffffff?text=RESTful+APIs"
  },
  {
    title: "Introduction to Web Scraping with Puppeteer",
    content: "Puppeteer is a Node library that provides a high-level API to control Chrome or Chromium. Learn how to scrape dynamic websites, automate browser testing, and generate screenshots.",
    author: "David Kim",
    url: "https://example.com/puppeteer-guide",
    publishedDate: new Date("2024-04-20"),
    imageUrl: "https://via.placeholder.com/800x400/9F7AEA/ffffff?text=Puppeteer"
  },
  {
    title: "Modern Frontend Development with React",
    content: "React is a JavaScript library for building user interfaces. Discover how to create dynamic, responsive web applications with React hooks, context API, and modern best practices.",
    author: "Lisa Anderson",
    url: "https://example.com/react-guide",
    publishedDate: new Date("2024-05-12"),
    imageUrl: "https://via.placeholder.com/800x400/F56565/ffffff?text=React"
  }
];

async function addTestData() {
  try {
    console.log('📊 Connecting to database...');
    await connectDB();

    console.log('🗑️  Clearing existing articles...');
    await Article.deleteMany({});

    console.log('➕ Adding test articles...');
    const inserted = await Article.insertMany(testArticles);

    console.log(`✅ Successfully added ${inserted.length} test articles!\n`);
    
    console.log('📚 Articles added:');
    inserted.forEach((article, index) => {
      console.log(`   ${index + 1}. ${article.title}`);
      console.log(`      Author: ${article.author}`);
      console.log(`      Date: ${article.publishedDate.toDateString()}\n`);
    });

    console.log('🎉 Test data setup complete!');
    console.log('👉 Open http://localhost:5173 to see the articles\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error adding test data:', error.message);
    process.exit(1);
  }
}

addTestData();
