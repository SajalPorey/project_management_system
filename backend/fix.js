const pool = require('./db/pool');

async function fixAll() {
  const correctHash = '$2b$10$6bOdA24YcJTgpkGjun9MGOEW1xxuAEGEv9T13jHVHWjGzPdnh/Y76';
  try {
    const [result] = await pool.execute(
      'UPDATE Users SET password_hash = ?, is_active = 1',
      [correctHash]
    );
    console.log('✅ Fixed', result.affectedRows, 'users. All passwords are now: Password@123');
  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    process.exit(0);
  }
}
fixAll();
