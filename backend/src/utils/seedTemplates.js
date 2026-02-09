import Collection from '../models/Collection.model.js';

/**
 * Seed template collections
 * Creates predefined Auth and User API test collections
 */
export async function seedTemplateCollections(userId) {
  try {
    // Check if templates already exist
    const existingAuth = await Collection.findOne({ 
      name: 'Auth Templates',
      userId 
    });

    if (existingAuth) {
      console.log('Template collections already exist');
      return;
    }

    // Auth Templates Collection
    const authCollection = await Collection.create({
      name: 'Auth Templates',
      description: 'Authentication API endpoints',
      userId,
      requests: [
        {
          name: 'Signup User',
          method: 'POST',
          url: 'http://localhost:5000/api/v1/auth/signup',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name: 'Test User',
            email: 'testuser@example.com',
            password: 'Test123!'
          }, null, 2),
          order: 0
        },
        {
          name: 'Login User',
          method: 'POST',
          url: 'http://localhost:5000/api/v1/auth/login',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email: 'testuser@example.com',
            password: 'Test123!'
          }, null, 2),
          order: 1
        },
        {
          name: 'Get Current User',
          method: 'GET',
          url: 'http://localhost:5000/api/v1/auth/me',
          headers: {
            'Authorization': 'Bearer YOUR_TOKEN_HERE'
          },
          body: '',
          order: 2
        },
        {
          name: 'Logout User',
          method: 'POST',
          url: 'http://localhost:5000/api/v1/auth/logout',
          headers: {
            'Authorization': 'Bearer YOUR_TOKEN_HERE'
          },
          body: '',
          order: 3
        }
      ]
    });

    // User API Tests Collection
    const userCollection = await Collection.create({
      name: 'User API Tests',
      description: 'User management and profile endpoints',
      userId,
      requests: [
        {
          name: 'Get All Users',
          method: 'GET',
          url: 'http://localhost:5000/api/v1/users',
          headers: {
            'Authorization': 'Bearer YOUR_TOKEN_HERE'
          },
          body: '',
          order: 0
        },
        {
          name: 'Get User by ID',
          method: 'GET',
          url: 'http://localhost:5000/api/v1/users/USER_ID',
          headers: {
            'Authorization': 'Bearer YOUR_TOKEN_HERE'
          },
          body: '',
          order: 1
        },
        {
          name: 'Update User Profile',
          method: 'PUT',
          url: 'http://localhost:5000/api/v1/users/USER_ID',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer YOUR_TOKEN_HERE'
          },
          body: JSON.stringify({
            name: 'Updated Name',
            email: 'updated@example.com'
          }, null, 2),
          order: 2
        },
        {
          name: 'Delete User',
          method: 'DELETE',
          url: 'http://localhost:5000/api/v1/users/USER_ID',
          headers: {
            'Authorization': 'Bearer YOUR_TOKEN_HERE'
          },
          body: '',
          order: 3
        },
        {
          name: 'Search Users',
          method: 'GET',
          url: 'http://localhost:5000/api/v1/users/search?q=test',
          headers: {
            'Authorization': 'Bearer YOUR_TOKEN_HERE'
          },
          body: '',
          order: 4
        }
      ]
    });

    console.log('✅ Template collections created successfully');
    return { authCollection, userCollection };
  } catch (error) {
    console.error('❌ Error creating template collections:', error);
    throw error;
  }
}
