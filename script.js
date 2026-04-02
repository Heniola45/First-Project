document.addEventListener('DOMContentLoaded', () => {
  const taskInput = document.getElementById('task-input');
  const addBtn = document.getElementById('add-btn');
  const taskList = document.getElementById('task-list');
  const taskCount = document.getElementById('task-count');
  const emptyState = document.getElementById('empty-state');

  // Load tasks from LocalStorage
  let tasks = JSON.parse(localStorage.getItem('premium-tasks')) || [];

  // Initialize UI
  renderTasks();

  // Add Task Event Listeners
  addBtn.addEventListener('click', addTask);
  taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      addTask();
    }
  });

  function addTask() {
    const text = taskInput.value.trim();
    if (!text) return;

    const newTask = {
      id: Date.now().toString(),
      text: text,
      completed: false
    };

    tasks.unshift(newTask); // Add to the beginning
    saveAndRender();
    taskInput.value = '';
    taskInput.focus();
  }

  function toggleTask(id) {
    tasks = tasks.map(task => 
      task.id === id ? { ...task, completed: !task.completed } : task
    );
    saveAndRender();
  }

  function deleteTask(id, element) {
    // Add remove animation
    element.classList.add('removing');
    
    // Wait for animation to finish before updating state
    setTimeout(() => {
      tasks = tasks.filter(task => task.id !== id);
      saveAndRender();
    }, 300);
  }

  function saveAndRender() {
    localStorage.setItem('premium-tasks', JSON.stringify(tasks));
    renderTasks();
  }

  function renderTasks() {
    // Update stats
    const pendingCount = tasks.filter(t => !t.completed).length;
    taskCount.textContent = `${pendingCount} task${pendingCount !== 1 ? 's' : ''} pending`;

    // Handle empty state
    if (tasks.length === 0) {
      emptyState.classList.remove('hidden');
      taskList.classList.add('hidden');
    } else {
      emptyState.classList.add('hidden');
      taskList.classList.remove('hidden');
    }

    // Clear list
    taskList.innerHTML = '';

    // Render items
    tasks.forEach(task => {
      const li = document.createElement('li');
      li.className = `task-item ${task.completed ? 'completed' : ''}`;
      
      li.innerHTML = `
        <div class="task-content" data-id="${task.id}">
          <div class="checkbox">
            <svg class="check-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          </div>
          <span class="task-text">${escapeHTML(task.text)}</span>
        </div>
        <button class="delete-btn" aria-label="Delete Task" data-id="${task.id}">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 6h18"></path>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          </svg>
        </button>
      `;

      taskList.appendChild(li);

      // Event delegation for toggle
      const taskContent = li.querySelector('.task-content');
      taskContent.addEventListener('click', () => toggleTask(task.id));

      // Event listener for delete
      const deleteBtn = li.querySelector('.delete-btn');
      deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation(); // Prevent triggering toggleTask
        deleteTask(task.id, li);
      });
    });
  }

  // Utility to prevent XSS
  function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }
});
