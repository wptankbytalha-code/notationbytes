document.addEventListener('DOMContentLoaded', () => {
  const TOKEN_KEY = 'nb_admin_token';
  const loginView = document.getElementById('loginView');
  const dashView = document.getElementById('dashView');
  const loginForm = document.getElementById('loginForm');
  const loginError = document.getElementById('loginError');
  const logoutBtn = document.getElementById('logoutBtn');
  const exportBtn = document.getElementById('exportBtn');
  const toastEl = document.getElementById('toast');

  const projectsList = document.getElementById('projectsList');
  const projCount = document.getElementById('projCount');
  const leadsList = document.getElementById('leadsList');
  const leadsCount = document.getElementById('leadsCount');

  const projectForm = document.getElementById('projectForm');
  const projFile = document.getElementById('projFile');
  const projPreview = document.getElementById('projPreview');

  let selectedImageBase64 = '';
  let cachedProjects = [];

  const showToast = (msg) => {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    setTimeout(() => toastEl.classList.remove('show'), 3200);
  };

  const getToken = () => sessionStorage.getItem(TOKEN_KEY) || '';

  const showDashboard = () => {
    loginView.classList.add('hidden');
    dashView.classList.remove('hidden');
    logoutBtn.classList.remove('hidden');
    exportBtn.classList.remove('hidden');
    loadProjects();
    loadLeads();
  };

  const showLogin = () => {
    sessionStorage.removeItem(TOKEN_KEY);
    dashView.classList.add('hidden');
    logoutBtn.classList.add('hidden');
    exportBtn.classList.add('hidden');
    loginView.classList.remove('hidden');
  };

  if (getToken()) {
    showDashboard();
  }

  // Login Submit
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginError.classList.add('hidden');
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;

    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        loginError.textContent = data.error || 'Invalid credentials';
        loginError.classList.remove('hidden');
        return;
      }
      sessionStorage.setItem(TOKEN_KEY, data.token);
      showDashboard();
    } catch {
      loginError.textContent = 'Cannot reach backend server.';
      loginError.classList.remove('hidden');
    }
  });

  logoutBtn.addEventListener('click', showLogin);

  // Tabs
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const target = btn.dataset.tab;
      document.getElementById('projectsTab').classList.toggle('hidden', target !== 'projectsTab');
      document.getElementById('leadsTab').classList.toggle('hidden', target !== 'leadsTab');
    });
  });

  // Image File -> Base64 Preview
  projFile.addEventListener('change', () => {
    const file = projFile.files[0];
    if (!file) {
      selectedImageBase64 = '';
      projPreview.style.display = 'none';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      selectedImageBase64 = reader.result;
      projPreview.src = selectedImageBase64;
      projPreview.style.display = 'block';
    };
    reader.readAsDataURL(file);
  });

  // Load Projects
  async function loadProjects() {
    try {
      const res = await fetch('/api/projects');
      const items = await res.json();
      cachedProjects = Array.isArray(items) ? items : [];
      projCount.textContent = cachedProjects.length;
      renderProjects();
    } catch {
      projectsList.innerHTML = '<p style="color:#fca5a5">Failed to load projects.</p>';
    }
  }

  function renderProjects() {
    if (!cachedProjects.length) {
      projectsList.innerHTML = '<p style="color:#a6aab0">No projects uploaded yet.</p>';
      return;
    }
    projectsList.innerHTML = '';
    cachedProjects.forEach((p) => {
      const card = document.createElement('div');
      card.className = 'proj-item';

      const img = document.createElement('img');
      img.src = p.image;
      img.alt = p.title;
      card.appendChild(img);

      const body = document.createElement('div');
      body.className = 'proj-body';

      const tagsDiv = document.createElement('div');
      tagsDiv.className = 'proj-tags';
      (p.tags || []).forEach((t) => {
        const span = document.createElement('span');
        span.textContent = t;
        tagsDiv.appendChild(span);
      });

      const h3 = document.createElement('h3');
      h3.textContent = p.title;

      const desc = document.createElement('p');
      desc.textContent = p.description;

      const foot = document.createElement('div');
      foot.className = 'proj-foot';

      const svc = document.createElement('small');
      svc.style.color = '#a6aab0';
      svc.textContent = p.service || '';

      const delBtn = document.createElement('button');
      delBtn.className = 'btn btn-danger';
      delBtn.textContent = 'Delete';
      delBtn.addEventListener('click', () => deleteProject(p.id));

      foot.append(svc, delBtn);
      body.append(tagsDiv, h3, desc, foot);
      card.appendChild(body);
      projectsList.appendChild(card);
    });
  }

  async function deleteProject(id) {
    try {
      const res = await fetch(`/api/projects?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { 'X-Admin-Token': getToken() },
      });
      if (res.status === 401) {
        showLogin();
        return;
      }
      showToast('Project deleted');
      loadProjects();
    } catch {
      showToast('Failed to delete project');
    }
  }

  // Upload New Project
  projectForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      title: document.getElementById('projTitle').value.trim(),
      tags: document.getElementById('projTags').value.split(',').map((s) => s.trim()).filter(Boolean),
      service: document.getElementById('projService').value,
      description: document.getElementById('projDesc').value.trim(),
      url: document.getElementById('projUrl').value.trim(),
      imageUrl: document.getElementById('projImageUrl').value.trim(),
      imageBase64: selectedImageBase64,
    };

    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Token': getToken(),
        },
        body: JSON.stringify(payload),
      });
      if (res.status === 401) {
        showLogin();
        return;
      }
      const data = await res.json();
      if (!res.ok || !data.ok) {
        showToast(data.error || 'Upload failed');
        return;
      }
      projectForm.reset();
      selectedImageBase64 = '';
      projPreview.style.display = 'none';
      showToast('Project uploaded & published live!');
      loadProjects();
    } catch {
      showToast('Error uploading project');
    }
  });

  // Load Leads
  async function loadLeads() {
    try {
      const res = await fetch('/api/leads', {
        headers: { 'X-Admin-Token': getToken() },
      });
      if (res.status === 401) return;
      const leads = await res.json();
      const arr = Array.isArray(leads) ? leads : [];
      leadsCount.textContent = arr.length;

      if (!arr.length) {
        leadsList.innerHTML = '<p style="color:#a6aab0">No client inquiries yet.</p>';
        return;
      }
      leadsList.innerHTML = '';
      arr.forEach((l) => {
        const card = document.createElement('div');
        card.className = 'lead-card';
        const left = document.createElement('div');
        const meta = document.createElement('div');
        meta.className = 'lead-meta';
        meta.textContent = `${l.service} • ${l.created_at || ''}`;
        const title = document.createElement('strong');
        title.textContent = `${l.name || 'Website Visitor'} (${l.email || 'no email'})`;
        const msg = document.createElement('p');
        msg.textContent = [l.website ? `Site: ${l.website}` : '', l.contact_detail ? `Contact: ${l.contact_detail}` : '', l.message].filter(Boolean).join(' — ');
        left.append(meta, title, msg);
        card.appendChild(left);
        leadsList.appendChild(card);
      });
    } catch {
      leadsList.innerHTML = '<p style="color:#fca5a5">Failed to load leads.</p>';
    }
  }

  // Export projects.json
  exportBtn.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(cachedProjects, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'projects.json';
    a.click();
    URL.revokeObjectURL(url);
  });
});
