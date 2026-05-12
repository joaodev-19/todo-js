document.addEventListener('DOMContentLoaded', () => {
    // Elementos da página
    const elements = {
        overlay: document.querySelector('.overlay'),
        taskForm: document.querySelector('.add-task-form'),
        editTaskForm: document.querySelector('.edit-task-form'),
        taskTableBody: document.querySelector('#task-table-body'),
    };

    // Array de tasks
    const states = {
        tasks: JSON.parse(localStorage.getItem('myTasks')) || [],
    }

    // Mapa de ações
    const actions = {
        "open-modal": (button) => {
            const modalId = button.getAttribute('data-target');
            if (!modalId) return;
            const modal = document.querySelector(modalId);
            if (!modalId) return;

            openModal(modal);
        },

        "close-modal": (button) => {
            const modal = button.closest('.modal');
            if (!modal) return;

            closeModal(modal);
        },
        "delete": (button) => {
            const modal = button.closest('.modal');
            const id = modal.dataset.currentId;

            if(id){
                states.tasks = states.tasks.filter(task => task.id != id);
                renderTable();
            }
    
            closeModal(modal);
        },
        "edit-confirm": (button, e) => {
            e.preventDefault();
            
            const modal = button.closest('.modal');
            const id = modal.dataset.currentId;

            const data = getFormData(elements.editTaskForm);
            updateTask(data, id);
            closeModal(modal);
        },
        "check": (button) => {
            const row = button.closest('tr');
            const id = row?.dataset.id;
            if (id) toggleTaskStatus(id);
        }
    }

    // Função para pegar os valores de um form e montar um objeto
    function getFormData(form){
        const formData = new FormData(form);
        const formattedData = Object.fromEntries(formData);
        form.reset();
        return formattedData;
    }

    // Função para criar task
    function createTask(data, id){
        const name = data.name;
        if (!name) return;

        const task = {
            id: Date.now().toString(),
            name: name,
            desc: data.desc || '',
            status: false
        };

        states.tasks.push(task);
        renderTable();
    };

    // Função para editar task
    function updateTask(data, id){
        const index = states.tasks.findIndex(t => t.id === id);
        if (index === -1) return console.log("Task not found.");

        states.tasks[index] = { ...states.tasks[index], ...data };
        renderTable();
    }

    // Função para marcar e desmarcar status de task
    function toggleTaskStatus(id){
        const task = states.tasks.find(t => t.id === id);
        if (task){
            task.status = !task.status;
            renderTable();
        }
    }

    // Função de renderização de tabela
    function renderTable(){
        if (states.tasks.length === 0){
            const row = `<tr><td colspan="4">Nenhuma tarefa registrada.</td></tr>`;
            elements.taskTableBody.innerHTML = row;
        }
        else {
            elements.taskTableBody.innerHTML = states.tasks.map(task => `
                <tr data-id="${task.id}">
                    <td>${task.name}</td>
                    <td>${task.desc ? task.desc : 'Sem descrição'}</td>
                    <td>${task.status ? 'Concluída' : 'Pendente'}</td>
                    <td>
                        <button data-action="open-modal" data-target="#edit-modal" class="btn btn-secondary">
                        Editar
                        </button>
                        <button data-action="check" class="btn btn-secondary">
                        Alterar status
                        </button>
                        <button data-action="open-modal" data-target="#delete-modal" class="btn btn-danger">
                        Remover
                        </button>
                    </td>
                </tr>
                `).join('');
        }
        localStorage.setItem('myTasks', JSON.stringify(states.tasks));
    }

    // Função de toggle overlay
    function toggleOverlay(){
        elements.overlay.classList.toggle('hidden');
    }

    // Funções de abrir e fechar modais
    function openModal(modal){
        if (modal.classList.contains('hidden')){
            modal.classList.remove('hidden');
            toggleOverlay();
        }
    }
    function closeModal(modal){
        if (!modal.classList.contains('hidden')){
            modal.classList.add('hidden');
            toggleOverlay();
        }
    }

    // Listeners
    elements.taskForm.addEventListener('submit', () => {
        event.preventDefault();
        const data = getFormData(elements.taskForm);
        createTask(data);
    });

    document.addEventListener('click', (e) => {
        const button = e.target.closest('button[data-action]');
        if (!button) return;

        const action = button.dataset.action;
                   
        if (action.includes('open-modal')){
            const targetId = button.dataset.target;
            const modal = document.querySelector(targetId);
            const row = button.closest('tr');
            const id = row?.dataset.id;

 

            if (modal && row){
                const id = row.dataset.id;
                modal.dataset.currentId = id;

                if (targetId === '#edit-modal'){
                    const task = states.tasks.find(t => t.id === id);
                    modal.querySelector('input[name="name"]').value = task.name;
                    modal.querySelector('input[name="desc"]').value = task.desc;
                }
            }
        }

        if (actions[action]){
            actions[action](button, e);
        }
    });


    // Renderização inicial
    renderTable();
})