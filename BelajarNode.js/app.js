const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User, Task } = require('./models'); // 1. Load model User dan Task sekaligus

const app = express();
const PORT = 3000;
const JWT_SECRET = 'KODE_RAHASIA_KANBAN_GW'; // Kunci pengaman token JWT

app.use(cors());
app.use(express.json());

// ==========================================
// 🔐 FITUR AUTHENTICATION (REGISTER & LOGIN)
// ==========================================

// 📝 1. ROUTE REGISTER: Bikin Akun Baru
app.post('/api/auth/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // Cek apakah email udah terdaftar
        const userExists = await User.findOne({ where: { email } });
        if (userExists) {
            return res.status(400).json({ message: 'Email sudah terdaftar, brok!' });
        }

        // Enkripsi password pake bcrypt
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Simpan ke database MySQL
        const newUser = await User.create({
            username,
            email,
            password: hashedPassword
        });

        res.status(201).json({ 
            message: 'Registrasi sukses, brok!', 
            userId: newUser.id 
        });
    } catch (error) {
        res.status(500).json({ message: 'Gagal register', error: error.message });
    }
});

// 🔑 2. ROUTE LOGIN: Masuk & Dapet Token JWT
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Cari user berdasarkan email
        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(400).json({ message: 'Email atau password salah, brok!' });
        }

        // Cek password cocok atau enggak
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Email atau password salah, brok!' });
        }

        // Bikin Token JWT sakti
        const token = jwt.sign(
            { userId: user.id, username: user.username }, 
            JWT_SECRET, 
            { expiresIn: '1d' }
        );

        res.json({
            message: 'Login berhasil!',
            token,
            user: { id: user.id, username: user.username }
        });
    } catch (error) {
        res.status(500).json({ message: 'Gagal login', error: error.message });
    }
});


// ==========================================
// 📋 FITUR KANBAN TASKS (Lanjutan Minggu Lalu)
// ==========================================

// 3. API: AMBIL SEMUA TUGAS (GET)
app.get('/api/tasks', async (req, res) => {
    try {
        const tasks = await Task.findAll(); 
        res.json(tasks);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 4. API: TAMBAH TUGAS (POST)
app.post('/api/tasks', async (req, res) => {
    try {
        const { text, userId } = req.body; // 🚀 Ambil userId juga dari Frontend
        if (!text) return res.status(400).json({ pesan: "Teks gak boleh kosong!" });
        if (!userId) return res.status(400).json({ pesan: "User ID wajib ada, brok!" });

        const newTask = await Task.create({
            text: text,
            status: 'todo',
            userId: userId // 🚀 Sekarang tugasnya otomatis punya pemilik!
        });
        res.status(201).json(newTask);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 5. API: UPDATE STATUS (PUT)
app.put('/api/tasks/:id', async (req, res) => {
    try {
        const { statusBaru } = req.body;
        const updated = await Task.update(
            { status: statusBaru }, 
            { where: { id: req.params.id } }
        );
        res.json({ pesan: "Status database berhasil diupdate!", updated });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 6. API: HAPUS TUGAS (DELETE)
app.delete('/api/tasks/:id', async (req, res) => {
    try {
        await Task.destroy({
            where: { id: req.params.id }
        });
        res.json({ pesan: "Tugas berhasil dihapus dari database!" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 🚀 SEKARANG FILE LISTEN NYA UDAH PASTI ADA DI PALING BAWAH INI, BROK!
app.listen(PORT, () => {
    console.log(`🚀 ORM FULLSTACK BACKEND JALAN DI http://localhost:${PORT}`);
});