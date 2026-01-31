const storeKey = "taskflow-rbac";

const seedData = {
  users: [
    { id: "u1", name: "Ava Manager", role: "Manager" },
    { id: "u2", name: "Leo Lead", role: "Team Lead" },
    { id: "u3", name: "Mia Member", role: "Team Member" },
    { id: "u4", name: "Noah Member", role: "Team Member" }
  ],
  projects: [
    {
      id: "p1",
      name: "Website Refresh",
      managerId: "u1",
      leadId: "u2",
      memberIds: ["u3", "u4"],
      dueDate: "2026-02-15"
    }
  ],
  tasks: [
    {
      id: "t1",
      projectId: "p1",
      title: "Create hero section",
      assignedTo: "u3",
      assignedBy: "u2",
      status: "In Progress",
      dueDate: "2026-02-05",
      comments: "Typography exploration underway"
    },
    {
      id: "t2",
      projectId: "p1",
      title: "Build dashboard layout",
      assignedTo: "u4",
      assignedBy: "u2",
      status: "To Do",
      dueDate: "2026-02-08",
      comments: "Awaiting wireframes"
    },
    {
      id: "t3",
      projectId: "p1",
      title: "Finalize color palette",
      assignedTo: "u2",
      assignedBy: "u2",
      status: "Completed",
      dueDate: "2026-02-03",
      comments: "Approved by manager"
    }
  ]
};

const state = {
  currentUserId: null,
  view: "overview",
  selectedProjectId: ""
};

const quickLogin = document.getElementById("quickLogin");
const profile = document.getElementById("profile");
const roleBadge = document.getElementById("roleBadge");
const overviewCards = document.getElementById("overviewCards");
const projectList = document.getElementById("projectList");
const taskBoard = document.getElementById("taskBoard");
const peopleList = document.getElementById("peopleList");
const modal = document.getElementById("modal");
const modalContent = document.getElementById("modalContent");
const loginScreen = document.getElementById("loginScreen");
const appScreen = document.getElementById("appScreen");
const projectFilter = document.getElementById("projectFilter");

const newProjectBtn = document.getElementById("newProjectBtn");
const newTaskBtn = document.getElementById("newTaskBtn");
const newMemberBtn = document.getElementById("newMemberBtn");

const logoutBtn = document.getElementById("logoutBtn");

const roles = ["Manager", "Team Lead", "Team Member"];

const loadData = () => {
  const saved = localStorage.getItem(storeKey);
  if (saved) {
    return JSON.parse(saved);
  }
  localStorage.setItem(storeKey, JSON.stringify(seedData));
  return JSON.parse(JSON.stringify(seedData));
};

const saveData = (data) => {
  localStorage.setItem(storeKey, JSON.stringify(data));
};

let data = loadData();

const getUser = (id) => data.users.find((user) => user.id === id);
const getProject = (id) => data.projects.find((project) => project.id === id);

const statusStyles = {
  "To Do": "#fde5d8",
  "In Progress": "#ffe6b0",
  Completed: "#d7f5d9"
};

const renderLogin = () => {
  quickLogin.innerHTML = "";
  data.users.forEach((user) => {
    const btn = document.createElement("button");
    btn.className = "ghost-outline";
    btn.textContent = `${user.name} · ${user.role}`;
    btn.addEventListener("click", () => login(user.id));
    quickLogin.appendChild(btn);
  });
};

const login = (userId) => {
  state.currentUserId = userId;
  localStorage.setItem("taskflow-current", userId);
  render();
};

const logout = () => {
  state.currentUserId = null;
  localStorage.removeItem("taskflow-current");
  render();
};

const setView = (view) => {
  state.view = view;
  document.querySelectorAll(".nav__btn").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.view === view);
  });
  document.querySelectorAll(".view").forEach((viewEl) => {
    viewEl.classList.toggle("is-active", viewEl.id === `view-${view}`);
  });
};

const renderProfile = () => {
  const user = getUser(state.currentUserId);
  if (!user) {
    profile.innerHTML = "<p class=\"muted\">Please login above.</p>";
    roleBadge.textContent = "";
    return;
  }
  profile.innerHTML = `
    <h3>${user.name}</h3>
    <p class="muted">${user.role}</p>
    <p class="code">ID: ${user.id}</p>
  `;
  roleBadge.textContent = user.role;
};

const getVisibleProjects = (user) => {
  if (user.role === "Manager") {
    return data.projects.filter((project) => project.managerId === user.id);
  }
  if (user.role === "Team Lead") {
    return data.projects.filter((project) => project.leadId === user.id);
  }
  return data.projects.filter((project) => project.memberIds.includes(user.id));
};

const renderOverview = () => {
  const user = getUser(state.currentUserId);
  if (!user) {
    overviewCards.innerHTML =
      "<div class='card'>Log in to see project progress.</div>";
    return;
  }
  const projects = getVisibleProjects(user);
  const totalTasks = projects.flatMap((project) =>
    data.tasks.filter((task) => task.projectId === project.id)
  );
  const completed = totalTasks.filter((task) => task.status === "Completed");
  const progress = totalTasks.length
    ? Math.round((completed.length / totalTasks.length) * 100)
    : 0;

  overviewCards.innerHTML = `
    <div class="card">
      <h3>${projects.length} Active Projects</h3>
      <p class="muted">You are actively collaborating.</p>
      <div class="progress"><span style="width: ${progress}%"></span></div>
      <p class="code">${progress}% tasks completed</p>
    </div>
    <div class="card">
      <h3>${totalTasks.length} Tasks Assigned</h3>
      <p class="muted">Tracked across your projects.</p>
    </div>
    <div class="card">
      <h3>${completed.length} Completed</h3>
      <p class="muted">Closed with status updates.</p>
    </div>
  `;
};

const renderProjects = () => {
  const user = getUser(state.currentUserId);
  if (!user) {
    projectList.innerHTML = "<div class='list-item'>Login required.</div>";
    return;
  }
  const projects = getVisibleProjects(user);
  projectList.innerHTML = "";
  projects.forEach((project) => {
    const lead = getUser(project.leadId) || { name: "Unassigned" };
    const members = project.memberIds
      .map((id) => getUser(id)?.name)
      .filter(Boolean)
      .join(", ");
    const tasks = data.tasks.filter((task) => task.projectId === project.id);
    const completed = tasks.filter((task) => task.status === "Completed");
    const progress = tasks.length
      ? Math.round((completed.length / tasks.length) * 100)
      : 0;
    const item = document.createElement("div");
    item.className = "list-item";
    item.innerHTML = `
      <div>
        <h3>${project.name}</h3>
        <p class="muted">Lead: ${lead.name}</p>
        <p class="muted">Members: ${members || "Not assigned"}</p>
        <p class="code">Due: ${project.dueDate || "Not set"}</p>
      </div>
      <div class="progress"><span style="width:${progress}%"></span></div>
      <p class="code">${progress}% complete</p>
    `;
    projectList.appendChild(item);
  });
};

const getVisibleTasks = (user) => {
  let tasks = [];
  if (user.role === "Team Member") {
    tasks = data.tasks.filter((task) => task.assignedTo === user.id);
  } else if (user.role === "Team Lead") {
    tasks = data.tasks.filter((task) => task.assignedBy === user.id);
  } else {
    const projects = getVisibleProjects(user).map((project) => project.id);
    tasks = data.tasks.filter((task) => projects.includes(task.projectId));
  }
  if (state.selectedProjectId) {
    tasks = tasks.filter((task) => task.projectId === state.selectedProjectId);
  }
  return tasks;
};

const populateProjectFilter = (user) => {
  const projects = getVisibleProjects(user);
  projectFilter.innerHTML = '<option value="">All Projects</option>';
  projects.forEach((project) => {
    const option = document.createElement("option");
    option.value = project.id;
    option.textContent = project.name;
    projectFilter.appendChild(option);
  });
  projectFilter.value = state.selectedProjectId;
};

const renderTasks = () => {
  const user = getUser(state.currentUserId);
  if (!user) {
    taskBoard.innerHTML = "<div class='column'>Login required.</div>";
    return;
  }
  populateProjectFilter(user);
  const tasks = getVisibleTasks(user);

  const columns = ["To Do", "In Progress", "Completed"];
  taskBoard.innerHTML = "";
  columns.forEach((status) => {
    const column = document.createElement("div");
    column.className = "column";
    column.innerHTML = `<h4>${status}</h4>`;

    tasks
      .filter((task) => task.status === status)
      .forEach((task) => {
        const project = getProject(task.projectId);
        const assignee = getUser(task.assignedTo);
        const card = document.createElement("div");
        card.className = "task";
        card.style.background = statusStyles[status];
        card.innerHTML = `
          <strong>${task.title}</strong>
          <p class="muted">${project?.name || "Project"}</p>
          <p class="code">@${assignee?.name || "Unassigned"}</p>
          <p class="code">Due: ${task.dueDate || "None"}</p>
          <p class="muted">${task.comments || ""}</p>
          ${renderTaskActions(user, task)}
        `;
        column.appendChild(card);
      });

    taskBoard.appendChild(column);
  });
};

const renderTaskActions = (user, task) => {
  const canUpdate =
    user.role === "Team Member" && task.assignedTo === user.id;
  if (!canUpdate) return "";
  return `
    <div class="task-actions">
      <select data-task="${task.id}" class="status-select">
        ${["To Do", "In Progress", "Completed"]
          .map(
            (status) =>
              `<option value="${status}" ${
                status === task.status ? "selected" : ""
              }>${status}</option>`
          )
          .join("")}
      </select>
    </div>
  `;
};

const renderPeople = () => {
  const user = getUser(state.currentUserId);
  if (!user) {
    peopleList.innerHTML = "<div class='list-item'>Login required.</div>";
    return;
  }
  peopleList.innerHTML = "";
  data.users.forEach((member) => {
    const item = document.createElement("div");
    item.className = "list-item";
    item.innerHTML = `
      <strong>${member.name}</strong>
      <p class="muted">${member.role}</p>
      <p class="code">${member.id}</p>
    `;
    peopleList.appendChild(item);
  });
};

const openModal = (content) => {
  modalContent.innerHTML = "";
  modalContent.appendChild(content);
  modal.style.display = "flex";
};

const closeModal = () => {
  modal.style.display = "none";
};

const buildProjectForm = () => {
  const form = document.createElement("form");
  form.className = "form";
  form.innerHTML = `
    <h3>Create Project</h3>
    <label>Project name</label>
    <input name="name" required />
    <label>Due date</label>
    <input type="date" name="dueDate" />
    <label>Assign team lead</label>
    <select name="leadId">
      <option value="">Select lead</option>
      ${data.users
        .filter((user) => user.role === "Team Lead")
        .map((user) => `<option value="${user.id}">${user.name}</option>`)
        .join("")}
    </select>
    <label>Select team members</label>
    <select name="members" multiple>
      ${data.users
        .filter((user) => user.role === "Team Member")
        .map((user) => `<option value="${user.id}">${user.name}</option>`)
        .join("")}
    </select>
    <button class="primary" type="submit">Create</button>
  `;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const members = formData.getAll("members");
    const project = {
      id: `p${Date.now()}`,
      name: formData.get("name"),
      managerId: state.currentUserId,
      leadId: formData.get("leadId"),
      memberIds: members,
      dueDate: formData.get("dueDate")
    };
    data.projects.push(project);
    saveData(data);
    closeModal();
    render();
  });
  return form;
};

const buildTaskForm = () => {
  const form = document.createElement("form");
  form.className = "form";
  const projects = data.projects;
  const projectOptions = projects
    .map((project) => `<option value="${project.id}">${project.name}</option>`)
    .join("");
  form.innerHTML = `
    <h3>Create Task</h3>
    <label>Task title</label>
    <input name="title" required />
    <label>Project</label>
    <select name="projectId">
      ${projectOptions}
    </select>
    <label>Assign to</label>
    <select name="assignedTo">
      ${data.users
        .filter((user) => user.role === "Team Member")
        .map((user) => `<option value="${user.id}">${user.name}</option>`)
        .join("")}
    </select>
    <label>Due date</label>
    <input type="date" name="dueDate" />
    <label>Comments</label>
    <textarea name="comments"></textarea>
    <button class="primary" type="submit">Create</button>
  `;
  if (state.selectedProjectId) {
    form.querySelector('[name="projectId"]').value = state.selectedProjectId;
  }
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const task = {
      id: `t${Date.now()}`,
      projectId: formData.get("projectId"),
      title: formData.get("title"),
      assignedTo: formData.get("assignedTo"),
      assignedBy: state.currentUserId,
      status: "To Do",
      dueDate: formData.get("dueDate"),
      comments: formData.get("comments")
    };
    data.tasks.push(task);
    saveData(data);
    closeModal();
    render();
  });
  return form;
};

const buildMemberForm = () => {
  const form = document.createElement("form");
  form.className = "form";
  form.innerHTML = `
    <h3>Add Member</h3>
    <label>Name</label>
    <input name="name" required />
    <label>Role</label>
    <select name="role">
      ${roles.map((role) => `<option value="${role}">${role}</option>`).join("")}
    </select>
    <button class="primary" type="submit">Add</button>
  `;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const user = {
      id: `u${Date.now()}`,
      name: formData.get("name"),
      role: formData.get("role")
    };
    data.users.push(user);
    saveData(data);
    closeModal();
    render();
  });
  return form;
};

const handleRolePermissions = () => {
  const user = getUser(state.currentUserId);
  if (!user) return;

  newProjectBtn.style.display = user.role === "Manager" ? "inline-flex" : "none";
  newMemberBtn.style.display = user.role === "Manager" ? "inline-flex" : "none";
  newTaskBtn.style.display = user.role === "Team Lead" ? "inline-flex" : "none";
};

const attachStatusHandlers = () => {
  document.querySelectorAll(".status-select").forEach((select) => {
    select.addEventListener("change", (event) => {
      const taskId = event.target.dataset.task;
      const task = data.tasks.find((t) => t.id === taskId);
      if (!task) return;
      task.status = event.target.value;
      saveData(data);
      render();
    });
  });
};

const render = () => {
  renderProfile();
  renderOverview();
  renderProjects();
  renderTasks();
  renderPeople();
  handleRolePermissions();
  attachStatusHandlers();
  const isLoggedIn = Boolean(state.currentUserId);
  loginScreen.classList.toggle("hidden", isLoggedIn);
  appScreen.classList.toggle("hidden", !isLoggedIn);
};

const init = () => {
  state.currentUserId = null;
  renderLogin();
  render();
  setView(state.view);
};

modal.addEventListener("click", (event) => {
  if (event.target === modal) {
    closeModal();
  }
});

logoutBtn.addEventListener("click", logout);

newProjectBtn.addEventListener("click", () => {
  openModal(buildProjectForm());
});

newTaskBtn.addEventListener("click", () => {
  openModal(buildTaskForm());
});

newMemberBtn.addEventListener("click", () => {
  openModal(buildMemberForm());
});

document.querySelectorAll(".nav__btn").forEach((btn) => {
  btn.addEventListener("click", () => setView(btn.dataset.view));
});

projectFilter.addEventListener("change", (event) => {
  state.selectedProjectId = event.target.value;
  renderTasks();
});

init();
