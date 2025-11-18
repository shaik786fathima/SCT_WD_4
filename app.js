const newListInput = document.getElementById('new-list-input');
const createListBtn = document.getElementById('create-list-btn');
const listsContainer = document.getElementById('lists-container');

let allLists = [];

function loadData() {
  const savedData = localStorage.getItem('todoAppData');
  if (savedData) {
    allLists = JSON.parse(savedData);
    renderAllLists();
  }
}

function saveData() {
  localStorage.setItem('todoAppData', JSON.stringify(allLists));
}

createListBtn.addEventListener('click', createNewList);

newListInput.addEventListener('keypress', function(e) {
  if (e.key === 'Enter') {
    createNewList();
  }
});

function createNewList() {
  const listName = newListInput.value.trim();

  if (listName === '') {
    alert('Please enter a list name!');
    return;
  }

  const exists = allLists.some(list => list.name.toLowerCase() === listName.toLowerCase());
  if (exists) {
    alert('A list with this name already exists!');
    return;
  }

  const newList = {
    id: Date.now(),
    name: listName,
    tasks: [] 
  };

  allLists.push(newList);

  newListInput.value = '';
 
  saveData();

  renderAllLists();
}

function deleteList(listId) {
  if (confirm('Are you sure you want to delete this list and all its tasks?')) {
    allLists = allLists.filter(list => list.id !== listId);
    saveData();
    renderAllLists();
  }
}

function addTask(listId) {
  const taskInput = document.getElementById(`task-input-${listId}`);
  const taskText = taskInput.value.trim();
  if (taskText === '') {
    alert('Please enter a task!');
    return;
  }

  const list = allLists.find(l => l.id === listId);

  const newTask = {
    id: Date.now(),
    text: taskText,
    completed: false,
    createdAt: new Date().toLocaleString()
  };
 
  list.tasks.push(newTask);

  taskInput.value = '';

  saveData();

  renderTasks(listId);
}

function deleteTask(listId, taskId) {
  const list = allLists.find(l => l.id === listId);
  list.tasks = list.tasks.filter(task => task.id !== taskId);
  saveData();
  renderTasks(listId);
}

function toggleComplete(listId, taskId) {
  const list = allLists.find(l => l.id === listId);
  const task = list.tasks.find(t => t.id === taskId);
  task.completed = !task.completed;
  saveData();
  renderTasks(listId);
}

function editTask(listId, taskId) {
  const list = allLists.find(l => l.id === listId);
  const task = list.tasks.find(t => t.id === taskId);
  const newText = prompt('Edit your task:', task.text);
  if (newText !== null && newText.trim() !== '') {
    task.text = newText.trim();
    saveData();
    renderTasks(listId);
  }
}

function renderAllLists() {
  listsContainer.innerHTML = '';
  if (allLists.length === 0) {
    listsContainer.innerHTML = `
      <div class="empty-state">
        <p>No lists yet. Create your first list above! 📝</p>
      </div>
    `;
    return;
  }

  allLists.forEach(list => {
    const listCard = document.createElement('div');
    listCard.className = 'list-card';
    listCard.innerHTML = `
      <div class="list-header">
        <h2 class="list-title">${escapeHtml(list.name)}</h2>
        <button class="btn-delete-list" onclick="deleteList(${list.id})">
          Delete List
        </button>
      </div>
      
      <div class="add-task-section">
        <input 
          type="text" 
          id="task-input-${list.id}" 
          class="add-task-input" 
          placeholder="Add a new task..."
          onkeypress="if(event.key === 'Enter') addTask(${list.id})"
        >
        <button class="btn-add-task" onclick="addTask(${list.id})">
          Add Task
        </button>
      </div>
      
      <div id="tasks-container-${list.id}" class="tasks-container">
        <!-- Tasks will be rendered here -->
      </div>
    `;
    listsContainer.appendChild(listCard);
    renderTasks(list.id);
  });
}

function renderTasks(listId) {
  const list = allLists.find(l => l.id === listId);
  const tasksContainer = document.getElementById(`tasks-container-${listId}`);
  tasksContainer.innerHTML = '';
  if (list.tasks.length === 0) {
    tasksContainer.innerHTML = `
      <div class="empty-state">
        <p style="font-size: 0.9rem;">No tasks yet. Add one above! ✨</p>
      </div>
    `;
    return;
  }

  list.tasks.forEach(task => {
    const taskItem = document.createElement('div');
    taskItem.className = 'task-item';
    if (task.completed) {
      taskItem.classList.add('completed');
    }
    taskItem.innerHTML = `
      <div class="task-content">
        <div class="task-text">${escapeHtml(task.text)}</div>
        <div class="task-time">Created: ${task.createdAt}</div>
      </div>
      <div class="task-actions">
        <button class="btn-task btn-complete" onclick="toggleComplete(${listId}, ${task.id})">
          ${task.completed ? 'Undo' : 'Done'}
        </button>
        <button class="btn-task btn-edit" onclick="editTask(${listId}, ${task.id})">
          Edit
        </button>
        <button class="btn-task btn-delete" onclick="deleteTask(${listId}, ${task.id})">
          Delete
        </button>
      </div>
    `;
    tasksContainer.appendChild(taskItem);
  });
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
loadData();
