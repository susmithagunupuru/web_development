
        // ============================================
        // DOM Elements
        // ============================================
        const taskInput = document.getElementById('taskInput');
        const addBtn = document.getElementById('addBtn');
        const taskList = document.getElementById('taskList');
        const totalTasksEl = document.getElementById('totalTasks');
        const activeTasksEl = document.getElementById('activeTasks');
        const completedTasksEl = document.getElementById('completedTasks');

        // ============================================
        // Task Array (stores all tasks)
        // ============================================
        let tasks = [];

        // ============================================
        // Load tasks from localStorage on page load
        // ============================================
        window.addEventListener('DOMContentLoaded', () => {
            const savedTasks = localStorage.getItem('tasks');
            if (savedTasks) {
                tasks = JSON.parse(savedTasks);
                renderTasks();
            } else {
                showEmptyState();
            }
        });

        // ============================================
        // Add Task Function
        // ============================================
        function addTask() {
            const taskText = taskInput.value.trim();

            // Input validation - prevent empty tasks
            if (taskText === '') {
                taskInput.focus();
                taskInput.style.borderColor = '#fc8181';
                setTimeout(() => {
                    taskInput.style.borderColor = '#e2e8f0';
                }, 500);
                return;
            }

            // Create task object
            const task = {
                id: Date.now(),
                text: taskText,
                completed: false
            };

            // Add to tasks array
            tasks.push(task);

            // Clear input
            taskInput.value = '';
            taskInput.focus();

            // Save and render
            saveTasks();
            renderTasks();
        }

        // ============================================
        // Toggle Task Completion
        // ============================================
        function toggleTask(id) {
            const task = tasks.find(t => t.id === id);
            if (task) {
                task.completed = !task.completed;
                saveTasks();
                renderTasks();
            }
        }

        // ============================================
        // Edit Task Function
        // ============================================
        function editTask(id) {
            const taskItem = document.querySelector(`[data-id="${id}"]`);
            const task = tasks.find(t => t.id === id);
            
            if (!task || !taskItem) return;

            // Store original text in case of cancel
            const originalText = task.text;

            // Replace task content with edit input
            taskItem.innerHTML = `
                <div class="checkbox" style="opacity: 0.3; cursor: default;"></div>
                <input type="text" class="task-input-edit" value="${escapeHtml(task.text)}" id="editInput-${id}">
                <button class="save-btn" onclick="saveEdit(${id}, '${escapeHtml(originalText).replace(/'/g, "\\'")}')">Save</button>
                <button class="cancel-btn" onclick="cancelEdit(${id}, '${escapeHtml(originalText).replace(/'/g, "\\'")}')">Cancel</button>
            `;

            // Focus the input and select text
            const input = document.getElementById(`editInput-${id}`);
            input.focus();
            input.select();

            // Allow Enter to save and Escape to cancel
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    saveEdit(id, originalText);
                }
            });

            input.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') {
                    cancelEdit(id, originalText);
                }
            });
        }

        // ============================================
        // Save Edited Task
        // ============================================
        function saveEdit(id, originalText) {
            const input = document.getElementById(`editInput-${id}`);
            const newText = input.value.trim();

            // Validation - prevent empty tasks
            if (newText === '') {
                input.style.borderColor = '#fc8181';
                input.focus();
                setTimeout(() => {
                    input.style.borderColor = '#667eea';
                }, 500);
                return;
            }

            // Update task text
            const task = tasks.find(t => t.id === id);
            if (task) {
                task.text = newText;
                saveTasks();
                renderTasks();
            }
        }

        // ============================================
        // Cancel Edit
        // ============================================
        function cancelEdit(id, originalText) {
            // Just re-render to restore original state
            renderTasks();
        }

        // ============================================
        // Delete Task Function
        // ============================================
        function deleteTask(id) {
            tasks = tasks.filter(t => t.id !== id);
            saveTasks();
            renderTasks();
        }

        // ============================================
        // Render Tasks to DOM
        // ============================================
        function renderTasks() {
            taskList.innerHTML = '';

            if (tasks.length === 0) {
                showEmptyState();
                updateStats();
                return;
            }

            tasks.forEach(task => {
                const li = document.createElement('li');
                li.className = `task-item ${task.completed ? 'completed' : ''}`;
                li.setAttribute('data-id', task.id);
                li.innerHTML = `
                    <div class="checkbox" onclick="toggleTask(${task.id})"></div>
                    <span class="task-text">${escapeHtml(task.text)}</span>
                    <div class="task-actions">
                        <button class="edit-btn" onclick="editTask(${task.id})">Edit</button>
                        <button class="delete-btn" onclick="deleteTask(${task.id})">Delete</button>
                    </div>
                `;
                taskList.appendChild(li);
            });

            updateStats();
        }

        // ============================================
        // Show Empty State
        // ============================================
        function showEmptyState() {
            taskList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">📝</div>
                    <div class="empty-state-text">No tasks yet. Add one to get started!</div>
                </div>
            `;
        }

        // ============================================
        // Update Statistics
        // ============================================
        function updateStats() {
            const total = tasks.length;
            const completed = tasks.filter(t => t.completed).length;
            const active = total - completed;

            totalTasksEl.textContent = total;
            activeTasksEl.textContent = active;
            completedTasksEl.textContent = completed;
        }

        // ============================================
        // Save to localStorage
        // ============================================
        function saveTasks() {
            localStorage.setItem('tasks', JSON.stringify(tasks));
        }

        // ============================================
        // Escape HTML to prevent XSS
        // ============================================
        function escapeHtml(text) {
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        }

        // ============================================
        // Event Listeners
        // ============================================
        addBtn.addEventListener('click', addTask);
        
        // Allow Enter key to add task
        taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                addTask();
            }
        });