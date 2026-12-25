const bcrypt = require('bcrypt');
const { promisePool } = require('../config/database');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (query) => {
  return new Promise((resolve) => {
    rl.question(query, resolve);
  });
};

const createAdmin = async () => {
  try {
    console.log('\n====================================');
    console.log('  Abel Car Corner - Admin Setup');
    console.log('====================================\n');

    const name = await question('Enter admin name: ');
    const email = await question('Enter admin email: ');
    const password = await question('Enter admin password: ');
    const confirmPassword = await question('Confirm password: ');

    if (!name || !email || !password) {
      console.error('\n❌ All fields are required.');
      rl.close();
      process.exit(1);
    }

    if (password !== confirmPassword) {
      console.error('\n❌ Passwords do not match.');
      rl.close();
      process.exit(1);
    }

    if (password.length < 6) {
      console.error('\n❌ Password must be at least 6 characters long.');
      rl.close();
      process.exit(1);
    }

    // Check if email already exists
    const [existingAdmins] = await promisePool.query(
      'SELECT id FROM admins WHERE email = ?',
      [email]
    );

    if (existingAdmins.length > 0) {
      console.error('\n❌ An admin with this email already exists.');
      rl.close();
      process.exit(1);
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Insert admin
    await promisePool.query(
      'INSERT INTO admins (name, email, password_hash) VALUES (?, ?, ?)',
      [name, email, passwordHash]
    );

    console.log('\n✅ Admin account created successfully!');
    console.log('\nYou can now login with:');
    console.log(`   Email: ${email}`);
    console.log(`   Password: [hidden]\n`);

    rl.close();
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error creating admin:', error.message);
    rl.close();
    process.exit(1);
  }
};

createAdmin();
