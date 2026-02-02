const bcrypt = require('bcryptjs');
const db = require('./db');

async function seedDatabase() {
  try {
    console.log('Starting database seeding...');

    // Create demo users
    const hashedPassword = await bcrypt.hash('demo123', 10);
    
    const demoUsers = [
      {
        username: 'john_doe',
        email: 'john@example.com',
        password_hash: hashedPassword,
        full_name: 'John Doe',
        bio: 'Full-stack developer passionate about community building',
        profession: 'Software Engineer',
        skills: ['JavaScript', 'React', 'Node.js'],
        latitude: 40.7128,
        longitude: -74.0060,
        location_name: 'New York, USA'
      },
      {
        username: 'jane_smith',
        email: 'jane@example.com',
        password_hash: hashedPassword,
        full_name: 'Jane Smith',
        bio: 'Medical professional dedicated to community health',
        profession: 'Doctor',
        skills: ['General Practice', 'Emergency Care', 'Pediatrics'],
        latitude: 51.5074,
        longitude: -0.1278,
        location_name: 'London, UK'
      },
      {
        username: 'mike_wilson',
        email: 'mike@example.com',
        password_hash: hashedPassword,
        full_name: 'Mike Wilson',
        bio: 'Sustainable energy consultant and environmental activist',
        profession: 'Engineer',
        skills: ['Solar Energy', 'Sustainability', 'Project Management'],
        latitude: 34.0522,
        longitude: -118.2437,
        location_name: 'Los Angeles, USA'
      },
      {
        username: 'sarah_healer',
        email: 'sarah@example.com',
        password_hash: hashedPassword,
        full_name: 'Sarah Johnson',
        bio: 'Holistic healer and wellness coach',
        profession: 'Healer',
        skills: ['Reiki', 'Meditation', 'Yoga', 'Nutrition'],
        latitude: 37.7749,
        longitude: -122.4194,
        location_name: 'San Francisco, USA'
      }
    ];

    for (const user of demoUsers) {
      await db.query(
        `INSERT INTO users (username, email, password_hash, full_name, bio, profession, skills, latitude, longitude, location_name)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
         ON CONFLICT (email) DO NOTHING`,
        [user.username, user.email, user.password_hash, user.full_name, user.bio, 
         user.profession, user.skills, user.latitude, user.longitude, user.location_name]
      );
    }

    console.log('✓ Demo users created (password: demo123)');

    // Create a demo group
    await db.query(
      `INSERT INTO groups (name, description, created_by, is_private)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT DO NOTHING`,
      ['Community Developers', 'A group for developers in our community', 1, false]
    );

    console.log('✓ Demo group created');

    // Create a demo event
    await db.query(
      `INSERT INTO events (title, description, created_by, location_name, latitude, longitude, start_time)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT DO NOTHING`,
      [
        'Community Tech Meetup',
        'Monthly meetup for tech professionals in the community',
        1,
        'Central Park, New York',
        40.7829,
        -73.9654,
        new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days from now
      ]
    );

    console.log('✓ Demo event created');

    // Create demo marketplace items
    await db.query(
      `INSERT INTO marketplace_items (seller_id, title, description, type, category, price, location_name)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT DO NOTHING`,
      [
        1,
        'Web Development Services',
        'Professional full-stack web development for your business',
        'service',
        'Technology',
        150.00,
        'New York, USA'
      ]
    );

    console.log('✓ Demo marketplace items created');

    console.log('\n✓ Database seeding completed successfully!');
    console.log('\nDemo credentials:');
    console.log('  Email: john@example.com');
    console.log('  Password: demo123');
    
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
}

seedDatabase();
