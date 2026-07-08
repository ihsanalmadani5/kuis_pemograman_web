import { useState, useEffect, memo } from 'react'

// =======================================================
// 🏎️ OPTIMASI: KOMPONEN MANDIRI YANG DIBUNGKUS memo()
// =======================================================
const TaskCard = memo(({ task, handleDragStart, handleDeleteTask }) => {
  // Log ini sengaja dipasang buat bahan bukti di video YouTube lo nanti!
  console.log(`[RENDER VIA MEMO] Kartu tugas "${task.text}" digambar.`);
  
  return (
    <div 
      style={styles.card} 
      draggable 
      onDragStart={(e) => handleDragStart(e, task.id)}
    >
      <p style={{ 
        textDecoration: task.status === "done" ? 'line-through' : 'none', 
        color: task.status === "done" ? '#888' : '#fff', 
        cursor: 'grab' 
      }}>
        {task.text}
      </p>
      {(task.status === "todo" || task.status === "done") && (
        <div style={{ textAlign: 'right', marginTop: '10px' }}>
          <button 
            onClick={() => handleDeleteTask(task.id)} 
            style={styles.btnDelete}
          >
            Hapus
          </button>
        </div>
      )}
    </div>
  );
});

// =======================================================
// 🏢 MAIN APPLICATION COMPONENT
// =======================================================
function App() {
  const [tasks, setTasks] = useState([])
  const [inputText, setInputText] = useState("")
  
  const [user, setUser] = useState(null)
  const [isRegister, setIsRegister] = useState(false)
  const [authInput, setAuthInput] = useState({ username: '', email: '', password: '' })

  const API_URL = "http://localhost:3000/api/tasks"
  const AUTH_URL = "http://localhost:3000/api/auth"

  useEffect(() => {
    const savedUser = localStorage.getItem('user')
    if (savedUser) {
      setUser(JSON.parse(savedUser))
    }
  }, [])

  useEffect(() => {
    if (user) {
      fetchTasks()
    }
  }, [user])

  const fetchTasks = async () => {
    try {
      const respon = await fetch(API_URL)
      const data = await respon.json()
      const myTasks = data.filter(t => t.userId === user.id)
      setTasks(myTasks)
    } catch (err) {
      console.error("Gagal konek backend, brok!", err)
    }
  }

  const handleAuthSubmit = async (e) => {
    e.preventDefault()
    const endpoint = isRegister ? 'register' : 'login'
    
    try {
      const res = await fetch(`${AUTH_URL}/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(authInput)
      })
      const data = await res.json()

      if (!res.ok) return alert(data.message)

      if (isRegister) {
        alert("Registrasi sukses! Silakan login, brok.")
        setIsRegister(false)
        setAuthInput({ username: '', email: '', password: '' })
      } else {
        alert("Login Berhasil! Welcome back, brok.")
        setUser(data.user)
        localStorage.setItem('token', data.token)
        localStorage.setItem('user', JSON.stringify(data.user))
      }
    } catch (err) {
      alert("Koneksi ke backend bermasalah!")
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    setTasks([])
  }

  const handleAddTask = async () => {
    if (inputText.trim() === "") return
    try {
      await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          text: inputText,
          userId: user.id
        })
      })
      setInputText("")
      fetchTasks()
    } catch (err) {
      console.error(err)
    }
  }

  const handleDragStart = (e, id) => {
    e.dataTransfer.setData("text/plain", id)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
  }

  const handleDrop = async (e, statusBaru) => {
    const id = e.dataTransfer.getData("text/plain")
    try {
      await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ statusBaru })
      })
      fetchTasks()
    } catch (err) {
      console.error(err)
    }
  }

  const handleDeleteTask = async (id) => {
    try {
      await fetch(`${API_URL}/${id}`, { method: "DELETE" })
      fetchTasks()
    } catch (err) {
      console.error(err)
    }
  }

  if (!user) {
    return (
      <div style={styles.container}>
        <div style={styles.authCard}>
          <h2 style={styles.authTitle}>{isRegister ? "📝 Daftar Akun Baru" : "🔑 Masuk Sistem Kanban"}</h2>
          <form onSubmit={handleAuthSubmit} style={styles.authForm}>
            {isRegister && (
              <input 
                type="text" 
                placeholder="Username" 
                value={authInput.username}
                onChange={(e) => setAuthInput({...authInput, username: e.target.value})}
                style={styles.inputAuth} 
                required
              />
            )}
            <input 
              type="email" 
              placeholder="Email" 
              value={authInput.email}
              onChange={(e) => setAuthInput({...authInput, email: e.target.value})}
              style={styles.inputAuth} 
              required
            />
            <input 
              type="password" 
              placeholder="Password" 
              value={authInput.password}
              onChange={(e) => setAuthInput({...authInput, password: e.target.value})}
              style={styles.inputAuth} 
              required
            />
            <button type="submit" style={styles.authButton}>
              {isRegister ? "Register Sekarang" : "Login"}
            </button>
          </form>
          <p style={styles.toggleText}>
            {isRegister ? "Udah punya akun? " : "Belum punya akun? "}
            <span style={styles.toggleLink} onClick={() => setIsRegister(!isRegister)}>
              {isRegister ? "Login di sini" : "Daftar di sini, brok"}
            </span>
          </p>
        </div>
      </div>
    )
  }

  return (
    <div style={styles.container}>
      <div style={styles.headerInfo}>
        <span style={{ fontWeight: 'bold' }}>👋 Halo, {user.username}!</span>
        <button onClick={handleLogout} style={styles.btnLogout}>Logout</button>
      </div>

      <h1 style={styles.mainTitle}>🎴 Fullstack Kanban Board (Drag & Drop Mode)</h1>
      
      <div style={styles.inputArea}>
        <input 
          type="text" 
          placeholder="Ada tugas/ide baru, brok?..." 
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
          style={styles.input}
        />
        <button onClick={handleAddTask} style={styles.addButton}>Tambah</button>
      </div>

      <div style={styles.board}>
        
        {/* KOLOM TO DO */}
        <div style={styles.column} onDragOver={handleDragOver} onDrop={(e) => handleDrop(e, "todo")}>
          <h2 style={{...styles.columnTitle, color: '#ff4d4d'}}>🔴 TO DO</h2>
          <div style={styles.cardContainer}>
            {tasks.filter(t => t.status === "todo").map(task => (
              <TaskCard 
                key={task.id} 
                task={task} 
                handleDragStart={handleDragStart} 
                handleDeleteTask={handleDeleteTask} 
              />
            ))}
          </div>
        </div>

        {/* KOLOM IN PROGRESS */}
        <div style={styles.column} onDragOver={handleDragOver} onDrop={(e) => handleDrop(e, "inprogress")}>
          <h2 style={{...styles.columnTitle, color: '#ffad33'}}>🟡 IN PROGRESS</h2>
          <div style={styles.cardContainer}>
            {tasks.filter(t => t.status === "inprogress").map(task => (
              <TaskCard 
                key={task.id} 
                task={task} 
                handleDragStart={handleDragStart} 
                handleDeleteTask={handleDeleteTask} 
              />
            ))}
          </div>
        </div>

        {/* KOLOM DONE */}
        <div style={styles.column} onDragOver={handleDragOver} onDrop={(e) => handleDrop(e, "done")}>
          <h2 style={{...styles.columnTitle, color: '#00cc66'}}>🟢 DONE</h2>
          <div style={styles.cardContainer}>
            {tasks.filter(t => t.status === "done").map(task => (
              <TaskCard 
                key={task.id} 
                task={task} 
                handleDragStart={handleDragStart} 
                handleDeleteTask={handleDeleteTask} 
              />
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}

const styles = {
  container: { padding: '2rem', fontFamily: 'sans-serif', backgroundColor: '#121212', minHeight: '100vh', color: '#fff', position: 'relative' },
  headerInfo: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#1e1e1e', padding: '10px 20px', borderRadius: '8px', marginBottom: '20px', border: '1px solid #333' },
  btnLogout: { padding: '6px 12px', backgroundColor: '#b32424', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' },
  mainTitle: { textAlign: 'center', marginBottom: '1.5rem', fontSize: '2rem' },
  inputArea: { display: 'flex', justifyContent: 'center', gap: '10px', marginBottom: '2.5rem' },
  input: { width: '350px', padding: '10px', borderRadius: '6px', border: '1px solid #444', backgroundColor: '#222', color: '#fff', fontSize: '1rem' },
  addButton: { padding: '10px 20px', borderRadius: '6px', border: 'none', backgroundColor: '#646cff', color: '#fff', fontWeight: 'bold', cursor: 'pointer' },
  board: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', alignItems: 'start' },
  column: { backgroundColor: '#1e1e1e', padding: '1rem', borderRadius: '10px', border: '1px solid #333', minHeight: '450px', transition: 'background-color 0.2s' },
  columnTitle: { fontSize: '1.2rem', fontWeight: 'bold', borderBottom: '2px solid #333', paddingBottom: '10px', marginBottom: '15px' },
  cardContainer: { display: 'flex', flexDirection: 'column', gap: '12px', minHeight: '350px' },
  card: { backgroundColor: '#2a2a2a', padding: '15px', borderRadius: '8px', border: '1px solid #444', boxShadow: '0 4px 6px rgba(0,0,0,0.2)', transition: 'transform 0.1s' },
  btnDelete: { padding: '4px 8px', backgroundColor: '#b32424', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.75rem' },
  authCard: { maxWidth: '400px', margin: '100px auto', backgroundColor: '#1e1e1e', padding: '30px', borderRadius: '12px', border: '1px solid #333', boxShadow: '0 10px 25px rgba(0,0,0,0.5)', textAlign: 'center' },
  authTitle: { marginBottom: '20px', fontSize: '1.5rem', fontWeight: 'bold' },
  authForm: { display: 'flex', flexDirection: 'column', gap: '15px' },
  inputAuth: { padding: '12px', borderRadius: '6px', border: '1px solid #444', backgroundColor: '#222', color: '#fff', fontSize: '1rem' },
  authButton: { padding: '12px', borderRadius: '6px', border: 'none', backgroundColor: '#646cff', color: '#fff', fontWeight: 'bold', fontSize: '1rem', cursor: 'pointer', marginTop: '5px' },
  toggleText: { marginTop: '20px', fontSize: '0.9rem', color: '#aaa' },
  toggleLink: { color: '#646cff', fontWeight: 'bold', cursor: 'pointer', textDecoration: 'underline' }
}

export default App