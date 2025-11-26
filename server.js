const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());

// --- Database Connection ---
const pool = new Pool({
  user: process.env.DB_USER || 'iveco_admin',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'iveco_service_db',
  password: process.env.DB_PASS || 'iveco_secret_pass',
  port: 5432,
});

// --- Database Initialization ---
const initDB = async () => {
  const client = await pool.connect();
  try {
    console.log('正在初始化数据库表结构...');
    
    // 1. Create Users Table (New)
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        name VARCHAR(100),
        role VARCHAR(20) DEFAULT 'operator',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    // 1.1 Upgrade Users Table (Add Vehicle Info)
    await client.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS plate VARCHAR(50)`);
    await client.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS model VARCHAR(100)`);
    await client.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS mileage VARCHAR(50)`);

    // 2. Create Orders Table
    await client.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY,
        order_no VARCHAR(50) UNIQUE,
        plate VARCHAR(50) NOT NULL,
        model VARCHAR(100),
        owner VARCHAR(100),
        user_id VARCHAR(50),
        service VARCHAR(255),
        status VARCHAR(50),
        advisor VARCHAR(100),
        time VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    // 2.1 Upgrade Orders Table (Add Order No and Mileage)
    await client.query(`ALTER TABLE orders ADD COLUMN IF NOT EXISTS order_no VARCHAR(50)`);
    await client.query(`ALTER TABLE orders ADD COLUMN IF NOT EXISTS mileage VARCHAR(50)`);

    // 3. Create CMS Table
    await client.query(`
      CREATE TABLE IF NOT EXISTS cms (
        id SERIAL PRIMARY KEY,
        type VARCHAR(20),
        title VARCHAR(255),
        subtitle TEXT,
        price NUMERIC(10, 2) DEFAULT 0,
        original_price NUMERIC(10, 2) DEFAULT 0,
        date DATE DEFAULT CURRENT_DATE,
        status VARCHAR(20),
        views INT DEFAULT 0,
        image_color VARCHAR(20)
      );
    `);

    // 4. Initialize Default Admin (Only if no users exist)
    const { rows: userCount } = await client.query('SELECT COUNT(*) FROM users');
    if (parseInt(userCount[0].count) === 0) {
      console.log('初始化默认管理员账号...');
      const salt = await bcrypt.genSalt(10);
      const hash = await bcrypt.hash('iveco2024', salt); // Default password
      await client.query(
        'INSERT INTO users (username, password_hash, name, role) VALUES ($1, $2, $3, $4)',
        ['admin', hash, '超级管理员', 'admin']
      );
    }

    // NOTE: Removed all demo data insertion for Orders and CMS as requested for production environment.

    console.log('数据库初始化完成。');
  } catch (err) {
    console.error('Database initialization failed:', err);
  } finally {
    client.release();
  }
};

// Retry connection logic for Docker startup timing
const connectWithRetry = () => {
  pool.query('SELECT NOW()', (err, res) => {
    if (err) {
      console.log('数据库连接失败，5秒后重试...');
      setTimeout(connectWithRetry, 5000);
    } else {
      console.log('已成功连接至 PostgreSQL 数据库');
      initDB();
    }
  });
};
connectWithRetry();

// --- Routes ---

// Login
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const { rows } = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
    if (rows.length === 0) return res.status(401).json({ success: false, message: '账号或密码错误' });

    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);
    
    if (isMatch) {
      // In a real production app, sign a JWT here. For now, returning user info is sufficient for internal network.
      res.json({ 
        success: true, 
        user: { id: user.id, username: user.username, name: user.name, role: user.role } 
      });
    } else {
      res.status(401).json({ success: false, message: '账号或密码错误' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- User Management API ---
app.get('/api/users', async (req, res) => {
  try {
    const { role, q } = req.query;
    let query = 'SELECT id, username, name, role, plate, model, mileage, created_at FROM users';
    const params = [];
    let whereClauses = [];

    if (role === 'staff') {
        whereClauses.push("role IN ('admin', 'operator')");
    } else if (role) {
        whereClauses.push(`role = $${params.length + 1}`);
        params.push(role);
    }

    if (q) {
        whereClauses.push(`(username ILIKE $${params.length + 1} OR name ILIKE $${params.length + 1} OR plate ILIKE $${params.length + 1})`);
        params.push(`%${q}%`);
    }

    if (whereClauses.length > 0) {
        query += ' WHERE ' + whereClauses.join(' AND ');
    }
    
    query += ' ORDER BY id ASC';
    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/register', async (req, res) => {
  const { username, password, name, plate, model, mileage } = req.body;
  try {
    const check = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
    if (check.rows.length > 0) return res.status(400).json({ error: '用户名已存在' });

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);
    
    // Force role to be 'customer'
    const { rows } = await pool.query(
      'INSERT INTO users (username, password_hash, name, role, plate, model, mileage) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id, username, name, role, plate, model, mileage',
      [username, hash, name, 'customer', plate || '', model || '', mileage || '']
    );
    
    res.json({ success: true, user: rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/users', async (req, res) => {
  const { username, password, name, role } = req.body;
  try {
    // Check if user exists
    const check = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
    if (check.rows.length > 0) return res.status(400).json({ error: '用户名已存在' });

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);
    
    const { rows } = await pool.query(
      'INSERT INTO users (username, password_hash, name, role) VALUES ($1, $2, $3, $4) RETURNING id, username, name, role, created_at',
      [username, hash, name, role]
    );
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/users/:id', async (req, res) => {
  try {
    // Prevent deleting the last admin or self (simplified logic: just prevent deleting 'admin')
    const userRes = await pool.query('SELECT username FROM users WHERE id = $1', [req.params.id]);
    if (userRes.rows.length > 0 && userRes.rows[0].username === 'admin') {
      return res.status(403).json({ error: '默认管理员不可删除' });
    }

    await pool.query('DELETE FROM users WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Orders API ---

app.get('/api/orders', async (req, res) => {
  try {
    const { userId, q } = req.query;
    let query = 'SELECT * FROM orders';
    const params = [];
    let whereClauses = [];

    if (userId) {
        whereClauses.push(`user_id = $${params.length + 1}`);
        params.push(userId);
    }

    if (q) {
        whereClauses.push(`(order_no ILIKE $${params.length + 1} OR plate ILIKE $${params.length + 1} OR owner ILIKE $${params.length + 1})`);
        params.push(`%${q}%`);
    }

    if (whereClauses.length > 0) {
        query += ' WHERE ' + whereClauses.join(' AND ');
    }

    query += ' ORDER BY id DESC';
    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/orders', async (req, res) => {
  const { plate, model, owner, user_id, service, status, advisor, time, mileage } = req.body;
  try {
    // Generate Order No: RO-YYYYMMDD-Random
    const dateStr = new Date().toISOString().slice(0,10).replace(/-/g, '');
    const random = Math.floor(1000 + Math.random() * 9000);
    const order_no = `RO-${dateStr}-${random}`;

    const { rows } = await pool.query(
      'INSERT INTO orders (order_no, plate, model, owner, user_id, service, status, advisor, time, mileage) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *',
      [order_no, plate, model, owner, user_id, service, status, advisor, time, mileage || '']
    );
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/orders/:id', async (req, res) => {
  const { id } = req.params;
  const { plate, model, owner, service, status, advisor, time, mileage } = req.body;
  try {
    const { rows } = await pool.query(
      'UPDATE orders SET plate=$1, model=$2, owner=$3, service=$4, status=$5, advisor=$6, time=$7, mileage=$8 WHERE id=$9 RETURNING *',
      [plate, model, owner, service, status, advisor, time, mileage || '', id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'Order not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/orders/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM orders WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- CMS API ---

app.get('/api/cms', async (req, res) => {
  try {
    const { publishedOnly } = req.query;
    let query = 'SELECT id, type, title, subtitle, price, original_price as "originalPrice", date, status, views, image_color as "imageColor" FROM cms';
    const params = [];
    
    if (publishedOnly === 'true') {
      query += ' WHERE status = $1';
      params.push('Published');
    }
    
    query += ' ORDER BY id DESC';
    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/cms', async (req, res) => {
  const { type, title, subtitle, price, originalPrice, status, imageColor } = req.body;
  try {
    const { rows } = await pool.query(
      'INSERT INTO cms (type, title, subtitle, price, original_price, status, image_color) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id, type, title, subtitle, price, original_price as "originalPrice", date, status, views, image_color as "imageColor"',
      [type, title, subtitle, price || 0, originalPrice || 0, status, imageColor || '#e2e8f0']
    );
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/cms/:id', async (req, res) => {
  const { id } = req.params;
  const { type, title, subtitle, price, originalPrice, status } = req.body;
  try {
    const { rows } = await pool.query(
      'UPDATE cms SET type=$1, title=$2, subtitle=$3, price=$4, original_price=$5, status=$6 WHERE id=$7 RETURNING id, type, title, subtitle, price, original_price as "originalPrice", date, status, views, image_color as "imageColor"',
      [type, title, subtitle, price, originalPrice, status, id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'Item not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/cms/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM cms WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`生产级 API 服务已启动，监听端口 ${PORT}`);
});