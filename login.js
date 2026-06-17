const loginBtn = document.getElementById('loginBtn');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const loginError = document.getElementById('loginError');
const showSignupBtn = document.getElementById('showSignupBtn');
const signupSection = document.getElementById('signupSection');
const signupBtn = document.getElementById('signupBtn');
const cancelSignupBtn = document.getElementById('cancelSignupBtn');
const signupError = document.getElementById('signupError');
const newUsernameInput = document.getElementById('newUsername');
const newPasswordInput = document.getElementById('newPassword');
const confirmPasswordInput = document.getElementById('confirmPassword');

function redirectToDashboard(username) {
  window.location.href = `dashboard.html?user=${encodeURIComponent(username)}`;
}

function showSignupForm() {
  signupSection.classList.remove('hidden');
  signupError.textContent = '';
  newUsernameInput.focus();
}

function hideSignupForm() {
  signupSection.classList.add('hidden');
  signupError.textContent = '';
  newUsernameInput.value = '';
  newPasswordInput.value = '';
  confirmPasswordInput.value = '';
}

loginBtn.addEventListener('click', async () => {
  const username = usernameInput.value.trim();
  const password = passwordInput.value.trim();

  if (!username || !password) {
    loginError.textContent = 'Username and password are required.';
    return;
  }

  try {
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const result = await response.json();
    if (!result.ok) {
      loginError.textContent = result.message;
      return;
    }
    redirectToDashboard(username);
  } catch (error) {
    loginError.textContent = 'Unable to login. Please try again.';
  }
});

showSignupBtn.addEventListener('click', showSignupForm);

signupBtn.addEventListener('click', async () => {
  const username = newUsernameInput.value.trim();
  const password = newPasswordInput.value.trim();
  const confirmPassword = confirmPasswordInput.value.trim();

  if (!username || !password || !confirmPassword) {
    signupError.textContent = 'All fields are required to create a new login.';
    return;
  }

  if (password !== confirmPassword) {
    signupError.textContent = 'Passwords do not match.';
    return;
  }

  try {
    const response = await fetch('/api/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const result = await response.json();
    if (!result.ok) {
      signupError.textContent = result.message;
      return;
    }
    redirectToDashboard(username);
  } catch (error) {
    signupError.textContent = 'Unable to create account. Please try again.';
  }
});

cancelSignupBtn.addEventListener('click', hideSignupForm);
