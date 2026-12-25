const bcrypt = require('bcrypt');
const { promisePool } = require('./config/database');

async function fixAdmin() {
  try {
    console.log('Creating admin account...');
    
    const name = 'Abel Adhanom';
    const email = 'admin@abelcarcorner.com';
    const password = 'admin123';
    
    // Generate hash
    const passwordHash = await bcrypt.hash(password, 10);
    console.log('Password hashed successfully');
    
    // Delete existing
    await promisePool.query('DELETE FROM admins WHERE email = ?', [email]);
    console.log('Cleared existing admin');
    
    // Insert new
    await promisePool.query(
      'INSERT INTO admins (name, email, password_hash) VALUES (?, ?, ?)',
      [name, email, passwordHash]
    );
    
    console.log('\n✅ Admin account created successfully!');
    console.log('\nCredentials:');
    console.log('📧 Email: admin@abelcarcorner.com');
    console.log('🔑 Password: admin123');
    console.log('\n');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

fixAdmin();
