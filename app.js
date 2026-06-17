const searchInput = document.getElementById('searchInput');
const toggleAddFormBtn = document.getElementById('toggleAddFormBtn');
const addEmployeeForm = document.getElementById('addEmployeeForm');
const addBtn = document.getElementById('addBtn');
const cancelAddBtn = document.getElementById('cancelAddBtn');
const employeeTableBody = document.getElementById('employeeTableBody');
const noEmployeesMessage = document.getElementById('noEmployeesMessage');
const formMessage = document.getElementById('formMessage');
const logoutBtn = document.getElementById('logoutBtn');

const empName = document.getElementById('empName');
const empId = document.getElementById('empId');
const empSalary = document.getElementById('empSalary');
const empEmail = document.getElementById('empEmail');
const empPhone = document.getElementById('empPhone');

let employees = [];
let currentUser = '';

function getCurrentUser() {
  const params = new URLSearchParams(window.location.search);
  return params.get('user') ? decodeURIComponent(params.get('user')) : '';
}

async function loadEmployees() {
  try {
    const response = await fetch(`/api/employees?user=${encodeURIComponent(currentUser)}`);
    const result = await response.json();
    if (response.ok) {
      employees = result;
    } else {
      employees = [];
    }
  } catch (error) {
    employees = [];
  }
}

function renderEmployeeTable() {
  const filter = searchInput.value.trim().toLowerCase();
  const filtered = employees.filter((emp) => {
    const target = `${emp.name} ${emp.id}`.toLowerCase();
    return target.includes(filter);
  });

  employeeTableBody.innerHTML = '';

  if (filtered.length === 0) {
    noEmployeesMessage.classList.remove('hidden');
    return;
  }

  noEmployeesMessage.classList.add('hidden');

  filtered.forEach((employee) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${employee.name}</td>
      <td>${employee.id}</td>
      <td>${employee.salary}</td>
      <td>${employee.email}</td>
      <td>${employee.phone}</td>
      <td><button class="secondary-btn delete-btn" data-emp-id="${employee.id}">Delete</button></td>
    `;
    employeeTableBody.appendChild(row);
  });
}

function toggleAddForm() {
  addEmployeeForm.classList.toggle('hidden');
  formMessage.textContent = '';
  if (!addEmployeeForm.classList.contains('hidden')) {
    empName.focus();
  }
}

function clearForm() {
  empName.value = '';
  empId.value = '';
  empSalary.value = '';
  empEmail.value = '';
  empPhone.value = '';
  formMessage.textContent = '';
}

function validateEmployee(employee) {
  if (!employee.name || !employee.id || !employee.salary || !employee.email || !employee.phone) {
    return 'All fields are required.';
  }

  const gmailPattern = /^[^\s@]+@gmail\.com$/i;
  if (!gmailPattern.test(employee.email)) {
    return 'Email must be a valid Gmail address ending with @gmail.com.';
  }

  const phoneDigits = employee.phone.replace(/\D/g, '');
  if (phoneDigits.length !== 10) {
    return 'Phone number must contain exactly 10 numeric digits.';
  }

  const duplicate = employees.some((emp) => emp.id === employee.id);
  if (duplicate) {
    return 'Employee ID already exists.';
  }
  return '';
}

async function addEmployee() {
  const newEmployee = {
    name: empName.value.trim(),
    id: empId.value.trim(),
    salary: empSalary.value.trim(),
    email: empEmail.value.trim(),
    phone: empPhone.value.trim(),
  };

  const validation = validateEmployee(newEmployee);
  if (validation) {
    formMessage.textContent = validation;
    return;
  }

  try {
    const response = await fetch('/api/employees', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user: currentUser, employee: newEmployee }),
    });
    const result = await response.json();
    if (!result.ok) {
      formMessage.textContent = result.message;
      return;
    }
    employees = result.employees;
    clearForm();
    toggleAddForm();
    renderEmployeeTable();
  } catch (error) {
    formMessage.textContent = 'Unable to save employee. Please try again.';
  }
}

async function deleteEmployee(employeeId) {
  try {
    const response = await fetch(`/api/employees?user=${encodeURIComponent(currentUser)}&id=${encodeURIComponent(employeeId)}`, {
      method: 'DELETE',
    });
    const result = await response.json();
    if (!result.ok) {
      return;
    }
    employees = result.employees;
    renderEmployeeTable();
  } catch (error) {
    console.error('Unable to delete employee', error);
  }
}

searchInput.addEventListener('input', renderEmployeeTable);
toggleAddFormBtn.addEventListener('click', toggleAddForm);
cancelAddBtn.addEventListener('click', () => {
  clearForm();
  toggleAddForm();
});
addBtn.addEventListener('click', addEmployee);

employeeTableBody.addEventListener('click', (event) => {
  const deleteButton = event.target.closest('.delete-btn');
  if (!deleteButton) return;
  const employeeId = deleteButton.dataset.empId;
  if (employeeId) {
    deleteEmployee(employeeId);
  }
});

logoutBtn.addEventListener('click', () => {
  window.location.href = 'index.html';
});

function setDashboardUser() {
  const dashboardUser = document.getElementById('dashboardUser');
  if (dashboardUser) {
    dashboardUser.textContent = currentUser;
  }
}

window.addEventListener('load', async () => {
  currentUser = getCurrentUser();
  if (!currentUser) {
    window.location.href = 'index.html';
    return;
  }
  setDashboardUser();
  await loadEmployees();
  renderEmployeeTable();
});
