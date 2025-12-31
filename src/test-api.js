/**
 * API Test Script
 * 
 * Comprehensive testing script for all CRUD endpoints.
 * Tests all functionality including validation, error handling, and edge cases.
 * 
 * Prerequisites:
 * - Server must be running on http://localhost:3000
 * - MongoDB must be connected
 * 
 * Run: node src/test-api.js
 */

const http = require('http');

const BASE_URL = 'http://localhost:3000';
let createdArticleId = null;

// ANSI color codes for terminal output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

/**
 * Make HTTP request
 */
function makeRequest(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(url, options, (res) => {
      let body = '';
      
      res.on('data', (chunk) => {
        body += chunk;
      });
      
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: parsed
          });
        } catch (error) {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: body
          });
        }
      });
    });

    req.on('error', reject);

    if (data) {
      req.write(JSON.stringify(data));
    }

    req.end();
  });
}

/**
 * Print test result
 */
function printResult(testName, passed, details = '') {
  const symbol = passed ? '✓' : '✗';
  const color = passed ? colors.green : colors.red;
  console.log(`  ${color}${symbol} ${testName}${colors.reset}`);
  if (details) {
    console.log(`    ${colors.cyan}${details}${colors.reset}`);
  }
}

/**
 * Test suite runner
 */
async function runTests() {
  console.log('\n' + '='.repeat(70));
  console.log(`${colors.blue}BeyondChats API - Comprehensive Test Suite${colors.reset}`);
  console.log('='.repeat(70) + '\n');

  let passed = 0;
  let failed = 0;

  try {
    // Test 1: GET / - API Info
    console.log(`${colors.yellow}Test 1: GET / - API Info${colors.reset}`);
    try {
      const res = await makeRequest('GET', '/');
      const success = res.statusCode === 200 && res.body.name;
      printResult('Should return API info', success, `Status: ${res.statusCode}`);
      success ? passed++ : failed++;
    } catch (error) {
      printResult('Should return API info', false, error.message);
      failed++;
    }

    // Test 2: POST /api/articles - Create article (valid)
    console.log(`\n${colors.yellow}Test 2: POST /api/articles - Create Article${colors.reset}`);
    try {
      const articleData = {
        title: 'Test Article for API Testing',
        url: `https://example.com/test-article-${Date.now()}`,
        content: 'This is a test article created by the API test script.',
        author: 'Test Script',
        publishedDate: '2025-12-30T00:00:00.000Z',
        imageUrl: 'https://example.com/test-image.jpg'
      };

      const res = await makeRequest('POST', '/api/articles', articleData);
      const success = res.statusCode === 201 && res.body.success;
      
      if (success && res.body.data) {
        createdArticleId = res.body.data._id;
      }
      
      printResult('Should create article with valid data', success, 
        `Status: ${res.statusCode}, ID: ${createdArticleId || 'N/A'}`);
      success ? passed++ : failed++;
    } catch (error) {
      printResult('Should create article with valid data', false, error.message);
      failed++;
    }

    // Test 3: POST /api/articles - Validation error
    console.log(`\n${colors.yellow}Test 3: POST /api/articles - Validation${colors.reset}`);
    try {
      const invalidData = {
        title: 'AB', // Too short
        url: 'invalid-url' // Not a valid URL
      };

      const res = await makeRequest('POST', '/api/articles', invalidData);
      const success = res.statusCode === 400;
      printResult('Should reject invalid data', success, 
        `Status: ${res.statusCode}, Errors: ${res.body.details?.length || 0}`);
      success ? passed++ : failed++;
    } catch (error) {
      printResult('Should reject invalid data', false, error.message);
      failed++;
    }

    // Test 4: POST /api/articles - Duplicate URL
    console.log(`\n${colors.yellow}Test 4: POST /api/articles - Duplicate Check${colors.reset}`);
    try {
      const duplicateData = {
        title: 'Duplicate Article',
        url: `https://example.com/test-article-${Date.now() - 1000}`, // Use a recent URL
        content: 'This should fail due to duplicate URL'
      };

      // Try to create with same URL
      await makeRequest('POST', '/api/articles', duplicateData);
      const res = await makeRequest('POST', '/api/articles', duplicateData);
      const success = res.statusCode === 409;
      printResult('Should reject duplicate URL', success, `Status: ${res.statusCode}`);
      success ? passed++ : failed++;
    } catch (error) {
      printResult('Should reject duplicate URL', false, error.message);
      failed++;
    }

    // Test 5: GET /api/articles - Get all with pagination
    console.log(`\n${colors.yellow}Test 5: GET /api/articles - Pagination${colors.reset}`);
    try {
      const res = await makeRequest('GET', '/api/articles?page=1&limit=5');
      const success = res.statusCode === 200 && 
                      res.body.pagination && 
                      res.body.data instanceof Array;
      printResult('Should return paginated articles', success, 
        `Items: ${res.body.data?.length || 0}, Page: ${res.body.pagination?.currentPage || 'N/A'}`);
      success ? passed++ : failed++;
    } catch (error) {
      printResult('Should return paginated articles', false, error.message);
      failed++;
    }

    // Test 6: GET /api/articles - Filter by author
    console.log(`\n${colors.yellow}Test 6: GET /api/articles - Filter by Author${colors.reset}`);
    try {
      const res = await makeRequest('GET', '/api/articles?author=Test Script');
      const success = res.statusCode === 200;
      printResult('Should filter articles by author', success, 
        `Found: ${res.body.data?.length || 0} articles`);
      success ? passed++ : failed++;
    } catch (error) {
      printResult('Should filter articles by author', false, error.message);
      failed++;
    }

    // Test 7: GET /api/articles - Sort
    console.log(`\n${colors.yellow}Test 7: GET /api/articles - Sorting${colors.reset}`);
    try {
      const res = await makeRequest('GET', '/api/articles?sort=-createdAt&limit=3');
      const success = res.statusCode === 200;
      printResult('Should sort articles', success, 
        `Status: ${res.statusCode}`);
      success ? passed++ : failed++;
    } catch (error) {
      printResult('Should sort articles', false, error.message);
      failed++;
    }

    // Test 8: GET /api/articles/search - Search
    console.log(`\n${colors.yellow}Test 8: GET /api/articles/search - Search${colors.reset}`);
    try {
      const res = await makeRequest('GET', '/api/articles/search?q=test');
      const success = res.statusCode === 200 && res.body.searchTerm === 'test';
      printResult('Should search articles', success, 
        `Found: ${res.body.count || 0} results`);
      success ? passed++ : failed++;
    } catch (error) {
      printResult('Should search articles', false, error.message);
      failed++;
    }

    // Test 9: GET /api/articles/oldest - Oldest articles
    console.log(`\n${colors.yellow}Test 9: GET /api/articles/oldest - Get Oldest${colors.reset}`);
    try {
      const res = await makeRequest('GET', '/api/articles/oldest?limit=3');
      const success = res.statusCode === 200;
      printResult('Should get oldest articles', success, 
        `Count: ${res.body.count || 0}`);
      success ? passed++ : failed++;
    } catch (error) {
      printResult('Should get oldest articles', false, error.message);
      failed++;
    }

    // Test 10: GET /api/articles/:id - Get single article
    if (createdArticleId) {
      console.log(`\n${colors.yellow}Test 10: GET /api/articles/:id - Get Single${colors.reset}`);
      try {
        const res = await makeRequest('GET', `/api/articles/${createdArticleId}`);
        const success = res.statusCode === 200 && res.body.data._id === createdArticleId;
        printResult('Should get article by ID', success, 
          `Status: ${res.statusCode}`);
        success ? passed++ : failed++;
      } catch (error) {
        printResult('Should get article by ID', false, error.message);
        failed++;
      }
    }

    // Test 11: GET /api/articles/:id - Invalid ID
    console.log(`\n${colors.yellow}Test 11: GET /api/articles/:id - Invalid ID${colors.reset}`);
    try {
      const res = await makeRequest('GET', '/api/articles/invalid-id');
      const success = res.statusCode === 400;
      printResult('Should reject invalid ID format', success, 
        `Status: ${res.statusCode}`);
      success ? passed++ : failed++;
    } catch (error) {
      printResult('Should reject invalid ID format', false, error.message);
      failed++;
    }

    // Test 12: GET /api/articles/:id - Non-existent ID
    console.log(`\n${colors.yellow}Test 12: GET /api/articles/:id - Not Found${colors.reset}`);
    try {
      const res = await makeRequest('GET', '/api/articles/507f1f77bcf86cd799439011');
      const success = res.statusCode === 404;
      printResult('Should return 404 for non-existent article', success, 
        `Status: ${res.statusCode}`);
      success ? passed++ : failed++;
    } catch (error) {
      printResult('Should return 404 for non-existent article', false, error.message);
      failed++;
    }

    // Test 13: PUT /api/articles/:id - Update article
    if (createdArticleId) {
      console.log(`\n${colors.yellow}Test 13: PUT /api/articles/:id - Update${colors.reset}`);
      try {
        const updateData = {
          title: 'Updated Test Article',
          content: 'This content has been updated'
        };

        const res = await makeRequest('PUT', `/api/articles/${createdArticleId}`, updateData);
        const success = res.statusCode === 200 && 
                        res.body.data.original && 
                        res.body.data.updated;
        printResult('Should update article and return original + updated', success, 
          `Changes: ${res.body.data?.changes?.join(', ') || 'N/A'}`);
        success ? passed++ : failed++;
      } catch (error) {
        printResult('Should update article and return original + updated', false, error.message);
        failed++;
      }
    }

    // Test 14: PUT /api/articles/:id - Validation error
    if (createdArticleId) {
      console.log(`\n${colors.yellow}Test 14: PUT /api/articles/:id - Update Validation${colors.reset}`);
      try {
        const invalidUpdate = {
          title: 'A', // Too short
          url: 'not-a-url'
        };

        const res = await makeRequest('PUT', `/api/articles/${createdArticleId}`, invalidUpdate);
        const success = res.statusCode === 400;
        printResult('Should reject invalid update data', success, 
          `Status: ${res.statusCode}`);
        success ? passed++ : failed++;
      } catch (error) {
        printResult('Should reject invalid update data', false, error.message);
        failed++;
      }
    }

    // Test 15: DELETE /api/articles/:id - Delete article
    if (createdArticleId) {
      console.log(`\n${colors.yellow}Test 15: DELETE /api/articles/:id - Delete${colors.reset}`);
      try {
        const res = await makeRequest('DELETE', `/api/articles/${createdArticleId}`);
        const success = res.statusCode === 200 && res.body.success;
        printResult('Should delete article', success, 
          `Status: ${res.statusCode}`);
        success ? passed++ : failed++;

        // Verify deletion
        const verifyRes = await makeRequest('GET', `/api/articles/${createdArticleId}`);
        const verified = verifyRes.statusCode === 404;
        printResult('Should confirm article is deleted', verified, 
          `Verify status: ${verifyRes.statusCode}`);
        verified ? passed++ : failed++;
      } catch (error) {
        printResult('Should delete article', false, error.message);
        failed++;
      }
    }

    // Test 16: DELETE /api/articles/:id - Delete non-existent
    console.log(`\n${colors.yellow}Test 16: DELETE /api/articles/:id - Not Found${colors.reset}`);
    try {
      const res = await makeRequest('DELETE', '/api/articles/507f1f77bcf86cd799439011');
      const success = res.statusCode === 404;
      printResult('Should return 404 when deleting non-existent article', success, 
        `Status: ${res.statusCode}`);
      success ? passed++ : failed++;
    } catch (error) {
      printResult('Should return 404 when deleting non-existent article', false, error.message);
      failed++;
    }

    // Test 17: Invalid route
    console.log(`\n${colors.yellow}Test 17: Invalid Route - 404 Handler${colors.reset}`);
    try {
      const res = await makeRequest('GET', '/api/invalid-route');
      const success = res.statusCode === 404;
      printResult('Should return 404 for invalid route', success, 
        `Status: ${res.statusCode}`);
      success ? passed++ : failed++;
    } catch (error) {
      printResult('Should return 404 for invalid route', false, error.message);
      failed++;
    }

    // Test 18: Query parameter validation
    console.log(`\n${colors.yellow}Test 18: Query Parameter Validation${colors.reset}`);
    try {
      const res = await makeRequest('GET', '/api/articles?page=-1&limit=500');
      const success = res.statusCode === 400;
      printResult('Should validate query parameters', success, 
        `Status: ${res.statusCode}`);
      success ? passed++ : failed++;
    } catch (error) {
      printResult('Should validate query parameters', false, error.message);
      failed++;
    }

  } catch (error) {
    console.error(`\n${colors.red}Fatal error during tests:${colors.reset}`, error);
  }

  // Final summary
  console.log('\n' + '='.repeat(70));
  console.log(`${colors.blue}Test Summary${colors.reset}`);
  console.log('='.repeat(70));
  console.log(`${colors.green}✓ Passed: ${passed}${colors.reset}`);
  console.log(`${colors.red}✗ Failed: ${failed}${colors.reset}`);
  console.log(`Total: ${passed + failed}`);
  console.log(`Success Rate: ${((passed / (passed + failed)) * 100).toFixed(1)}%`);
  console.log('='.repeat(70) + '\n');

  process.exit(failed > 0 ? 1 : 0);
}

// Check if server is running
console.log(`\n${colors.cyan}Checking if server is running at ${BASE_URL}...${colors.reset}`);

makeRequest('GET', '/')
  .then(() => {
    console.log(`${colors.green}✓ Server is running${colors.reset}`);
    runTests();
  })
  .catch((error) => {
    console.error(`\n${colors.red}✗ Cannot connect to server at ${BASE_URL}${colors.reset}`);
    console.error(`${colors.yellow}Please start the server first: npm start${colors.reset}\n`);
    process.exit(1);
  });
