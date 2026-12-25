const bcrypt = require('bcrypt');
bcrypt.hash('admin123', 10, (err, hash) => {
    if (err) {
        console.error('Error:', err);
        process.exit(1);
    }
    console.log(hash);
    process.exit(0);
});
