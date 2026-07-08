const todoInput = document.getElementById('todo-input');
const addBtn = document.getElementById('add-btn');
const todoList = document.getElementById('todo-list');

// Alamat API Server Node.js kita
const API_URL = 'http://localhost:3000/api/todos';

// 1. [READ] Ambil data dari server Node.js pake fetch()
async function loadTodos() {
    try {
        const respon = await fetch(API_URL);
        const dataTodos = await respon.json();
        renderTodos(dataTodos);
    } catch (error) {
        console.error("Gagal ngambil data dari server:", error);
    }
}

// 2. Tampilkan data ke layar HTML
function renderTodos(todos) {
    todoList.innerHTML = ''; 
    
    todos.forEach((todo) => {
        const li = document.createElement('li');
        li.className = 'flex justify-between items-center p-2 border rounded bg-gray-50';
        
        li.innerHTML = `
            <span>${todo.text}</span>
            <button onclick="deleteTodo(${todo.id})" class="text-red-500 hover:text-red-700 font-bold px-2">
                Hapus
            </button>
        `;
        todoList.appendChild(li);
    });
}

// 3. [CREATE] Tambah data kirim ke server pake POST
async function addTodo() {
    const value = todoInput.value.trim();
    if (value === '') return;

    try {
        await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: value }) // Kirim data text ke server
        });

        todoInput.value = '';
        loadTodos(); // Refresh data terbaru dari server
    } catch (error) {
        console.error("Gagal nambah tugas:", error);
    }
}

// 4. [DELETE] Hapus data di server pake DELETE
async function deleteTodo(id) {
    try {
        await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });
        loadTodos(); // Refresh data terbaru setelah dihapus
    } catch (error) {
        console.error("Gagal hapus tugas:", error);
    }
}

// --- LISTENERS ---
addBtn.addEventListener('click', addTodo);
todoInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTodo();
});

// Jalankan fungsi load data pertama kali pas web dibuka
loadTodos();