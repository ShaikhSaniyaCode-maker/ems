// State Management
const state = {
    employees: [],
    currentPage: 1,
    rowsPerPage: 10,
    searchQuery: '',
    editingId: null
};

// DOM Elements
const elements = {
    tableBody: document.getElementById('employeeTableBody'),
    emptyState: document.getElementById('emptyState'),
    modal: document.getElementById('employeeModal'),
    form: document.getElementById('employeeForm'),
    modalTitle: document.getElementById('modalTitle'),
    searchInput: document.getElementById('searchInput'),
    addBtn: document.getElementById('addEmployeeBtn'),
    closeModalBtn: document.getElementById('closeModalBtn'),
    cancelBtn: document.getElementById('cancelBtn'),
    prevBtn: document.getElementById('prevBtn'),
    nextBtn: document.getElementById('nextBtn'),
    paginationNumbers: document.getElementById('paginationNumbers'),
    startRange: document.getElementById('startRange'),
    endRange: document.getElementById('endRange'),
    totalCount: document.getElementById('totalCount'),
    toast: document.getElementById('toast'),
    toastMessage: document.getElementById('toastMessage')
};

// Seed Data (if empty)
const SEED_DATA = [
    { id: '1', firstName: 'John', lastName: 'Doe', email: 'john@example.com', department: 'Engineering', salary: 85000 },
    { id: '2', firstName: 'Jane', lastName: 'Smith', email: 'jane@example.com', department: 'Marketing', salary: 72000 },
    { id: '3', firstName: 'Mike', lastName: 'Johnson', email: 'mike@example.com', department: 'Sales', salary: 65000 },
    { id: '4', firstName: 'Sarah', lastName: 'Williams', email: 'sarah@example.com', department: 'HR', salary: 60000 },
    { id: '5', firstName: 'David', lastName: 'Brown', email: 'david@example.com', department: 'Finance', salary: 78000 },
    { id: '6', firstName: 'Emily', lastName: 'Davis', email: 'emily@example.com', department: 'Engineering', salary: 92000 },
    { id: '7', firstName: 'James', lastName: 'Miller', email: 'james@example.com', department: 'Sales', salary: 68000 },
    { id: '8', firstName: 'Jessica', lastName: 'Wilson', email: 'jessica@example.com', department: 'Marketing', salary: 74000 },
    { id: '9', firstName: 'Daniel', lastName: 'Moore', email: 'daniel@example.com', department: 'Engineering', salary: 81000 },
    { id: '10', firstName: 'Lisa', lastName: 'Taylor', email: 'lisa@example.com', department: 'HR', salary: 62000 },
    { id: '11', firstName: 'Robert', lastName: 'Anderson', email: 'robert@example.com', department: 'Finance', salary: 76000 },
    { id: '12', firstName: 'Mary', lastName: 'Thomas', email: 'mary@example.com', department: 'Sales', salary: 69000 }
];

// Initialization
function init() {
    loadData();
    setupEventListeners();
    render();
}

// Data Handling
function loadData() {
    const stored = localStorage.getItem('ems_employees');
    if (stored) {
        state.employees = JSON.parse(stored);
    } else {
        state.employees = [...SEED_DATA];
        saveData();
    }
}

function saveData() {
    localStorage.setItem('ems_employees', JSON.stringify(state.employees));
}

// Event Listeners
function setupEventListeners() {
    elements.searchInput.addEventListener('input', (e) => {
        state.searchQuery = e.target.value.toLowerCase();
        state.currentPage = 1;
        render();
    });

    elements.addBtn.addEventListener('click', () => openModal());
    elements.closeModalBtn.addEventListener('click', closeModal);
    elements.cancelBtn.addEventListener('click', closeModal);
    elements.modal.addEventListener('click', (e) => {
        if (e.target === elements.modal) closeModal();
    });

    elements.form.addEventListener('submit', handleFormSubmit);

    elements.prevBtn.addEventListener('click', () => {
        if (state.currentPage > 1) {
            state.currentPage--;
            render();
        }
    });

    elements.nextBtn.addEventListener('click', () => {
        const totalPages = Math.ceil(getFilteredEmployees().length / state.rowsPerPage);
        if (state.currentPage < totalPages) {
            state.currentPage++;
            render();
        }
    });
}

// Logic
function getFilteredEmployees() {
    if (!state.searchQuery) return state.employees;
    return state.employees.filter(emp =>
        emp.firstName.toLowerCase().includes(state.searchQuery) ||
        emp.lastName.toLowerCase().includes(state.searchQuery) ||
        emp.email.toLowerCase().includes(state.searchQuery) ||
        emp.department.toLowerCase().includes(state.searchQuery)
    );
}

function getPaginatedData(data) {
    const start = (state.currentPage - 1) * state.rowsPerPage;
    const end = start + state.rowsPerPage;
    return {
        data: data.slice(start, end),
        start: start,
        end: Math.min(end, data.length),
        total: data.length
    };
}

// Rendering
function render() {
    const filtered = getFilteredEmployees();
    const { data, start, end, total } = getPaginatedData(filtered);

    // Update Table
    elements.tableBody.innerHTML = '';

    if (data.length === 0) {
        elements.tableBody.closest('table').classList.add('hidden');
        elements.emptyState.classList.remove('hidden');
    } else {
        elements.tableBody.closest('table').classList.remove('hidden');
        elements.emptyState.classList.add('hidden');

        data.forEach(emp => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>#${emp.id}</td>
                <td>
                    <div style="display: flex; align-items: center; gap: 0.75rem;">
                        <div style="width: 32px; height: 32px; background: #e0e7ff; color: #4f46e5; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.8rem; font-weight: 600;">
                            ${emp.firstName[0]}${emp.lastName[0]}
                        </div>
                        <div>
                            <div style="font-weight: 500;">${emp.firstName} ${emp.lastName}</div>
                        </div>
                    </div>
                </td>
                <td>${emp.email}</td>
                <td><span style="background: #f3f4f6; padding: 2px 8px; border-radius: 12px; font-size: 0.85rem; font-weight: 500; color: #374151;">${emp.department}</span></td>
                <td>$${Number(emp.salary).toLocaleString()}</td>
                <td>
                    <button class="btn btn-icon edit" onclick="editEmployee('${emp.id}')" title="Edit">
                        <i class="fa-solid fa-pen-to-square"></i>
                    </button>
                    <button class="btn btn-icon delete" onclick="deleteEmployee('${emp.id}')" title="Delete">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </td>
            `;
            elements.tableBody.appendChild(row);
        });
    }

    // Update Pagination Info
    elements.startRange.textContent = total === 0 ? 0 : start + 1;
    elements.endRange.textContent = end;
    elements.totalCount.textContent = total;

    // Update Pagination Buttons
    const totalPages = Math.ceil(total / state.rowsPerPage);
    elements.prevBtn.disabled = state.currentPage === 1;
    elements.nextBtn.disabled = state.currentPage === totalPages || total === 0;

    renderPaginationNumbers(totalPages);
}

function renderPaginationNumbers(totalPages) {
    elements.paginationNumbers.innerHTML = '';

    // Simple pagination logic for demo (show all pages up to a limit, could be improved)
    for (let i = 1; i <= totalPages; i++) {
        if (totalPages > 7 && (i > 2 && i < totalPages - 1) && (i < state.currentPage - 1 || i > state.currentPage + 1)) {
            if (i === 3 || i === totalPages - 2) {
                const s = document.createElement('span');
                s.textContent = '...';
                s.style.padding = '0 5px';
                s.style.color = 'var(--text-muted)';
                elements.paginationNumbers.appendChild(s);
            }
            continue;
        }

        const btn = document.createElement('div');
        btn.classList.add('page-number');
        if (i === state.currentPage) btn.classList.add('active');
        btn.textContent = i;
        btn.onclick = () => {
            state.currentPage = i;
            render();
        };
        elements.paginationNumbers.appendChild(btn);
    }
}

// Modal Actions
function openModal(employee = null) {
    elements.modal.classList.remove('hidden');
    elements.form.reset();

    if (employee) {
        state.editingId = employee.id;
        elements.modalTitle.textContent = 'Edit Employee';
        document.getElementById('firstName').value = employee.firstName;
        document.getElementById('lastName').value = employee.lastName;
        document.getElementById('email').value = employee.email;
        document.getElementById('department').value = employee.department;
        document.getElementById('salary').value = employee.salary;
    } else {
        state.editingId = null;
        elements.modalTitle.textContent = 'Add New Employee';
    }
}

function closeModal() {
    elements.modal.classList.add('hidden');
    state.editingId = null;
}

function handleFormSubmit(e) {
    e.preventDefault();
    const formData = {
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value,
        email: document.getElementById('email').value,
        department: document.getElementById('department').value,
        salary: document.getElementById('salary').value
    };

    if (state.editingId) {
        // Update
        const index = state.employees.findIndex(emp => emp.id === state.editingId);
        if (index !== -1) {
            state.employees[index] = { ...state.employees[index], ...formData };
            showToast('Employee updated successfully');
        }
    } else {
        // Create
        const newEmployee = {
            id: Date.now().toString(),
            ...formData
        };
        state.employees.unshift(newEmployee); // Add to top
        showToast('New employee added successfully');
    }

    saveData();
    closeModal();
    render();
}

// Exposed Global Functions for HTML onClick attributes
window.editEmployee = function (id) {
    const emp = state.employees.find(e => e.id === id);
    if (emp) openModal(emp);
};

window.deleteEmployee = function (id) {
    if (confirm('Are you sure you want to delete this employee?')) {
        state.employees = state.employees.filter(e => e.id !== id);
        saveData();

        // Adjust page if deleting last item on page
        const totalNow = getFilteredEmployees().length;
        const totalPages = Math.ceil(totalNow / state.rowsPerPage);
        if (state.currentPage > totalPages && state.currentPage > 1) {
            state.currentPage--;
        }

        render();
        showToast('Employee deleted', 'success');
    }
};

function showToast(msg, type = 'success') {
    elements.toastMessage.textContent = msg;
    elements.toast.classList.remove('hidden');
    setTimeout(() => {
        elements.toast.classList.add('hidden');
    }, 3000);
}

// Start App
init();
