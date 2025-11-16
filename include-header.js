function showUserInHeader(){
  const btnLogin = document.getElementById('btnLogin');
  const btnSignup = document.getElementById('btnSignup');
  const userBox = document.getElementById('userBox'); // an element to show user name
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  if(token){
    // show user
    if(btnLogin) btnLogin.style.display = 'none';
    if(btnSignup) btnSignup.style.display = 'none';
    if(userBox){
      userBox.innerHTML = `<span>${user.name || 'User'}</span> <button id="logoutBtn">Logout</button>`;
      userBox.style.display = 'block';
    }
  } else {
    if(btnLogin) btnLogin.style.display = '';
    if(btnSignup) btnSignup.style.display = '';
    if(userBox) userBox.style.display = 'none';
  }
}

document.addEventListener('DOMContentLoaded', showUserInHeader);
document.addEventListener('click', (e)=>{
  if(e.target && e.target.id === 'logoutBtn'){
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    showUserInHeader();
  }
});
