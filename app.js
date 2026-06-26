// Passcode Protection
const CORRECT_PASSCODE = "1932"; // Founder's birth year - secure and memorable

document.addEventListener("DOMContentLoaded", () => {
  // Check auth status
  if (sessionStorage.getItem("rf_authorized") === "true") {
    document.getElementById("lockScreen").classList.add("hidden");
    initializeApplication();
  } else {
    setupLockScreen();
  }
});

function setupLockScreen() {
  const lockScreen = document.getElementById("lockScreen");
  const passcodeField = document.getElementById("passcode");
  const loginBtn = document.getElementById("btnLogin");
  const errorMsg = document.getElementById("errorMsg");

  function attemptLogin() {
    if (passcodeField.value === CORRECT_PASSCODE) {
      sessionStorage.setItem("rf_authorized", "true");
      lockScreen.classList.add("hidden");
      initializeApplication();
    } else {
      errorMsg.textContent = "Invalid Passcode. Please try again.";
      passcodeField.value = "";
      passcodeField.focus();
    }
  }

  loginBtn.addEventListener("click", attemptLogin);
  passcodeField.addEventListener("keypress", (e) => {
    if (e.key === "Enter") attemptLogin();
  });
}

// Application State Management
let state = {
  eventData: {},
  ngos: [],
  buses: [],
  contacts: [],
  checklists: [],
  dosAndDonts: {}
};

function initializeApplication() {
  // Load data from LocalStorage or seed from mockData.js
  loadData();

  // Setup tab routing
  setupNavigation();

  // Render initial views
  renderAll();

  // Setup event listeners for forms and modals
  setupEventHandlers();
}

function loadData() {
  const storedData = localStorage.getItem("rf_event_manager_state");
  if (storedData) {
    state = JSON.parse(storedData);
  } else {
    // Read from window variables initialized in mockData.js
    state.eventData = window.INITIAL_EVENT_DATA || {};
    state.ngos = window.INITIAL_NGOs || [];
    state.buses = window.INITIAL_BUSES || [];
    state.contacts = window.INITIAL_CONTACTS || [];
    state.checklists = window.INITIAL_CHECKLISTS || [];
    state.dosAndDonts = window.INITIAL_DOS_AND_DONTS || {};
    saveData();
  }
}

function saveData() {
  localStorage.setItem("rf_event_manager_state", JSON.stringify(state));
}

// Navigation & Tab Switching
function setupNavigation() {
  const navItems = document.querySelectorAll(".nav-item");
  const tabContents = document.querySelectorAll(".tab-content");

  navItems.forEach(item => {
    item.addEventListener("click", () => {
      const tabId = item.getAttribute("data-tab");

      // Set active nav item
      navItems.forEach(nav => nav.classList.remove("active"));
      item.classList.add("active");

      // Set active tab content
      tabContents.forEach(content => {
        content.classList.remove("active");
        if (content.id === `${tabId}Tab`) {
          content.classList.add("active");
        }
      });

      // Special rendering actions when changing tabs
      if (tabId === "dashboard") {
        renderDashboard();
      } else if (tabId === "ngos") {
        renderNgosTab();
      } else if (tabId === "checklists") {
        renderChecklistsTab();
      } else if (tabId === "contacts") {
        renderContactsTab();
      } else if (tabId === "whatsapp") {
        renderWhatsAppTab();
      }
    });
  });
}

function renderAll() {
  renderDashboard();
  renderNgosTab();
  renderChecklistsTab();
  renderContactsTab();
  renderWhatsAppTab();
}

// ------------------------------------------------------------
// DASHBOARD VIEW RENDERING
// ------------------------------------------------------------
function renderDashboard() {
  // Update header details
  document.getElementById("eventDateHeader").textContent = new Date(state.eventData.date).toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  // Calculate attendance metrics
  const totalTarget = state.eventData.targetChildrenCount;
  const totalCommitted = state.ngos.reduce((sum, ngo) => sum + ngo.committedChildren, 0);
  const totalCheckedIn = state.ngos
    .filter(ngo => ngo.status === "Arrived")
    .reduce((sum, ngo) => sum + ngo.actualChildren, 0);
  
  document.getElementById("dashTotalTarget").textContent = totalTarget;
  document.getElementById("dashTotalCheckedIn").textContent = totalCheckedIn;
  document.getElementById("dashRemaining").textContent = Math.max(0, totalTarget - totalCheckedIn);

  // Update circular progress ring
  const percentage = Math.min(100, Math.round((totalCheckedIn / totalTarget) * 100)) || 0;
  const circle = document.getElementById("progressRingCircle");
  const radius = circle.r.baseVal.value;
  const circumference = 2 * Math.PI * radius;
  
  circle.style.strokeDasharray = `${circumference} ${circumference}`;
  const offset = circumference - (percentage / 100) * circumference;
  circle.style.strokeDashoffset = offset;
  
  document.getElementById("progressPercentageText").textContent = `${percentage}%`;

  // Render Session Schedule
  const sessionList = document.getElementById("dashSessionList");
  sessionList.innerHTML = state.eventData.sessions.map(session => `
    <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--card-border); padding-bottom: 0.75rem;">
      <div>
        <div style="font-weight: 600; font-size: 0.95rem;">${session.name}</div>
        <div style="font-size: 0.8rem; color: var(--text-secondary); margin-top: 0.25rem;">
          <i class="fas fa-map-marker-alt"></i> ${session.location} &nbsp;|&nbsp; <i class="fas fa-user-circle"></i> ${session.lead}
        </div>
      </div>
      <div class="badge badge-purple">${session.time}</div>
    </div>
  `).join('');

  // Render active NGO turnout progress
  const activeNgoList = document.getElementById("dashNgoList");
  activeNgoList.innerHTML = state.ngos.map(ngo => {
    const ngoPct = Math.min(100, Math.round((ngo.actualChildren / ngo.committedChildren) * 100)) || 0;
    let badgeClass = "badge-blue";
    if (ngo.status === "Arrived") badgeClass = "badge-green";
    else if (ngo.status === "En Route to NMACC") badgeClass = "badge-purple";
    else if (ngo.status === "En Route to NGO") badgeClass = "badge-coral";

    return `
      <tr>
        <td style="font-weight:600;">${ngo.name}</td>
        <td>${ngo.committedChildren}</td>
        <td style="font-weight:600; color: ${ngo.status === 'Arrived' ? 'var(--accent-green)' : 'white'}">${ngo.actualChildren}</td>
        <td>
          <div style="display:flex; align-items:center; gap:0.5rem;">
            <div style="flex-grow:1; background:rgba(255,255,255,0.05); height:6px; border-radius:3px; overflow:hidden; min-width:80px;">
              <div style="background:var(--accent-blue); width:${ngoPct}%; height:100%; border-radius:3px;"></div>
            </div>
            <span style="font-size:0.8rem; width:35px; text-align:right;">${ngoPct}%</span>
          </div>
        </td>
        <td><span class="badge ${badgeClass}">${ngo.status}</span></td>
      </tr>
    `;
  }).join('');

  // Render live bus locations
  const busList = document.getElementById("dashBusList");
  busList.innerHTML = state.buses.map(bus => {
    let statusColor = "var(--text-secondary)";
    if (bus.status === "Arrived") statusColor = "var(--accent-green)";
    else if (bus.status === "En Route to NMACC") statusColor = "var(--accent-blue)";
    else if (bus.status === "En Route to NGO") statusColor = "var(--accent-coral)";

    const ngo = state.ngos.find(n => n.id === bus.assignedNgoId);
    const assignedNgoName = ngo ? ngo.name : "Unassigned";

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom: 1px solid var(--card-border); padding-bottom: 0.75rem;">
        <div>
          <div style="font-weight:600; display:flex; align-items:center; gap:0.5rem;">
            <i class="fas fa-bus" style="color: ${statusColor};"></i> ${bus.name} 
            <span style="font-size:0.75rem; color:var(--text-secondary); font-weight:normal;">(${bus.licensePlate})</span>
          </div>
          <div style="font-size: 0.75rem; color: var(--text-secondary); margin-top:0.25rem;">
            NGO: <strong>${assignedNgoName}</strong> | Vol: ${bus.volunteerName}
          </div>
        </div>
        <div style="text-align:right;">
          <span class="badge ${bus.status === 'Arrived' ? 'badge-green' : bus.status === 'En Route to NMACC' ? 'badge-blue' : 'badge-coral'}">${bus.status}</span>
          <div style="font-size:0.65rem; color:var(--text-secondary); margin-top:0.25rem;">Updated: ${bus.lastUpdated}</div>
        </div>
      </div>
    `;
  }).join('');

  // Render recent 3 upcoming checklists
  const checklistList = document.getElementById("dashChecklistList");
  const uncheckedItems = [];
  state.checklists.forEach(cat => {
    cat.items.forEach(item => {
      if (!item.checked) {
        uncheckedItems.push({ category: cat.category, ...item });
      }
    });
  });

  checklistList.innerHTML = uncheckedItems.slice(0, 3).map(item => `
    <div style="display:flex; align-items:center; gap:0.75rem; border-bottom: 1px solid var(--card-border); padding-bottom: 0.75rem;">
      <i class="far fa-circle" style="color:var(--text-secondary);"></i>
      <div style="flex-grow:1;">
        <div style="font-size:0.85rem; font-weight:500;">${item.task}</div>
        <span class="badge badge-purple" style="font-size:0.6rem; padding:0.1rem 0.4rem; margin-top:0.25rem; display:inline-block;">${item.category}</span>
      </div>
    </div>
  `).join('');

  if (uncheckedItems.length === 0) {
    checklistList.innerHTML = `<div style="text-align:center; color:var(--text-secondary); font-size:0.85rem; padding:1rem;">🎉 All planning tasks checked off!</div>`;
  }
}

// ------------------------------------------------------------
// NGOs & TRANSPORT TAB VIEW
// ------------------------------------------------------------
function renderNgosTab() {
  // Update gap analysis values
  const totalCommitted = state.ngos.reduce((sum, n) => sum + n.committedChildren, 0);
  const totalActual = state.ngos.reduce((sum, n) => sum + n.actualChildren, 0);
  const gap = totalCommitted - totalActual;
  const successRate = totalCommitted > 0 ? Math.round((totalActual / totalCommitted) * 100) : 100;

  document.getElementById("ngoCommittedSum").textContent = totalCommitted;
  document.getElementById("ngoActualSum").textContent = totalActual;
  document.getElementById("ngoVariancePercent").textContent = `${successRate}% Success`;

  const gapIndicator = document.getElementById("ngoGapIndicator");
  gapIndicator.textContent = `Gap: -${gap} children`;
  if (gap === 0) {
    gapIndicator.style.color = "var(--accent-green)";
  } else {
    gapIndicator.style.color = "var(--accent-coral)";
  }

  // Render NGOs Grid/Table
  const nList = document.getElementById("ngoTableBody");
  nList.innerHTML = state.ngos.map(ngo => {
    let rowBadge = "badge-blue";
    if (ngo.status === "Arrived") rowBadge = "badge-green";
    else if (ngo.status === "En Route to NMACC") rowBadge = "badge-purple";
    else if (ngo.status === "En Route to NGO") rowBadge = "badge-coral";

    return `
      <tr>
        <td style="font-weight:600;">${ngo.name}</td>
        <td>
          <div style="font-weight:500;">${ngo.coordinator}</div>
          <div style="font-size:0.75rem; color:var(--text-secondary);">${ngo.mobile}</div>
        </td>
        <td style="font-size:0.8rem; max-width: 150px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${ngo.address}">${ngo.address}</td>
        <td>${ngo.committedChildren}</td>
        <td style="font-weight:600; color:${ngo.actualChildren < ngo.committedChildren ? 'var(--accent-coral)' : 'var(--accent-green)'}">${ngo.actualChildren}</td>
        <td><span class="badge ${rowBadge}">${ngo.status}</span></td>
        <td>
          <button class="btn btn-secondary btn-icon" onclick="openEditNgoModal('${ngo.id}')" title="Edit Stats">
            <i class="fas fa-edit"></i>
          </button>
        </td>
      </tr>
    `;
  }).join('');

  // Render Transport Roster
  const tList = document.getElementById("transportRoster");
  tList.innerHTML = state.buses.map(bus => {
    const ngo = state.ngos.find(n => n.id === bus.assignedNgoId);
    const ngoName = ngo ? ngo.name : "Unassigned";

    return `
      <div class="card" style="padding:1.25rem;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start;">
          <div>
            <h4 style="font-size:1.05rem; font-weight:600; display:flex; align-items:center; gap:0.5rem;">
              <i class="fas fa-bus" style="color: var(--accent-blue);"></i> ${bus.name}
            </h4>
            <span style="font-size:0.75rem; color:var(--text-secondary);">${bus.licensePlate}</span>
          </div>
          <select onchange="updateBusStatus('${bus.id}', this.value)" style="padding:0.25rem 0.5rem; font-size:0.8rem; background:var(--bg-primary); border-radius:6px;">
            <option value="Scheduled" ${bus.status === 'Scheduled' ? 'selected' : ''}>Scheduled</option>
            <option value="En Route to NGO" ${bus.status === 'En Route to NGO' ? 'selected' : ''}>En Route to NGO</option>
            <option value="En Route to NMACC" ${bus.status === 'En Route to NMACC' ? 'selected' : ''}>En Route to NMACC</option>
            <option value="Arrived" ${bus.status === 'Arrived' ? 'selected' : ''}>Arrived</option>
            <option value="Completed" ${bus.status === 'Completed' ? 'selected' : ''}>Completed</option>
          </select>
        </div>
        <div style="display:flex; flex-direction:column; gap:0.35rem; font-size:0.8rem; color:var(--text-secondary); margin-top:0.5rem;">
          <div>Assigned NGO: <strong style="color:white;">${ngoName}</strong></div>
          <div>Driver: <strong>${bus.driverName}</strong> (${bus.driverContact})</div>
          <div>Volunteer: <strong>${bus.volunteerName}</strong> (${bus.volunteerContact})</div>
        </div>
        <div style="font-size:0.65rem; text-align:right; color:var(--text-secondary); border-top:1px solid var(--card-border); padding-top:0.5rem; margin-top:0.5rem;">
          Last updated: ${bus.lastUpdated}
        </div>
      </div>
    `;
  }).join('');
}

// ------------------------------------------------------------
// CHECKLISTS TAB VIEW RENDERING
// ------------------------------------------------------------
function renderChecklistsTab() {
  const container = document.getElementById("checklistsContainer");
  container.innerHTML = state.checklists.map((categoryObj, catIdx) => {
    const itemsHtml = categoryObj.items.map((item, itemIdx) => {
      const isCheckedClass = item.checked ? "checked" : "";
      const isCheckedIcon = item.checked ? "fas fa-check" : "fas fa-check"; // icon style toggled in css
      return `
        <div class="checklist-item ${isCheckedClass}" onclick="toggleChecklistItem(${catIdx}, ${itemIdx})">
          <div class="checklist-checkbox ${isCheckedClass}">
            <i class="${isCheckedIcon}"></i>
          </div>
          <span style="flex-grow:1; font-size:0.9rem; cursor:pointer;">${item.task}</span>
        </div>
      `;
    }).join('');

    return `
      <div class="card" style="gap:1rem;">
        <div class="card-header" style="border-bottom: 1px solid var(--card-border); padding-bottom: 0.5rem;">
          <h3 class="checklist-category-title">${categoryObj.category}</h3>
          <button class="btn btn-secondary" style="padding:0.25rem 0.5rem; font-size:0.75rem;" onclick="openAddTaskModal(${catIdx})">
            <i class="fas fa-plus"></i> Add
          </button>
        </div>
        <div class="checklist-items">
          ${itemsHtml}
        </div>
      </div>
    `;
  }).join('');

  // Render Do's and Don'ts side-by-side
  const dosContainer = document.getElementById("dosContainer");
  dosContainer.innerHTML = state.dosAndDonts.dos.map(doItem => `
    <div class="rule-card rule-card-do">
      <i class="fas fa-check-circle"></i>
      <span style="font-size:0.85rem; line-height:1.4;">${doItem}</span>
    </div>
  `).join('');

  const dontsContainer = document.getElementById("dontsContainer");
  dontsContainer.innerHTML = state.dosAndDonts.donts.map(dontItem => `
    <div class="rule-card rule-card-dont">
      <i class="fas fa-times-circle"></i>
      <span style="font-size:0.85rem; line-height:1.4;">${dontItem}</span>
    </div>
  `).join('');
}

function toggleChecklistItem(catIdx, itemIdx) {
  state.checklists[catIdx].items[itemIdx].checked = !state.checklists[catIdx].items[itemIdx].checked;
  saveData();
  renderChecklistsTab();
  renderDashboard(); // Update dashboard metrics too
}

// ------------------------------------------------------------
// CONTACTS TAB VIEW RENDERING
// ------------------------------------------------------------
function renderContactsTab() {
  const container = document.getElementById("contactsGrid");
  container.innerHTML = state.contacts.map(c => {
    const initials = c.name.split(' ').map(n => n[0]).join('');
    return `
      <div class="contact-card">
        <div style="display:flex; align-items:center; gap:1rem;">
          <div class="contact-avatar">${initials}</div>
          <div class="contact-info">
            <div class="contact-name">${c.name}</div>
            <div class="contact-role">${c.role}</div>
            <div class="contact-dept">${c.department}</div>
          </div>
        </div>
        <div class="contact-actions">
          <a class="contact-action-btn" href="tel:${c.phone.replace(/\s+/g, '')}">
            <i class="fas fa-phone-alt"></i> Call
          </a>
          <a class="contact-action-btn" href="mailto:${c.email}">
            <i class="fas fa-envelope"></i> Email
          </a>
        </div>
      </div>
    `;
  }).join('');
}

// ------------------------------------------------------------
// WHATSAPP INTEGRATION TAB VIEW RENDERING
// ------------------------------------------------------------
const MESSAGE_TEMPLATES = [
  {
    id: "t-dispatch",
    name: "Bus Dispatch Alert",
    text: "RF Emotions Lab Info: Bus {busName} has been dispatched to pick up children from {ngoName} ({committedChildren} children expected). Driver: {driverName} ({driverContact}). Coordinator: {volunteerName}."
  },
  {
    id: "t-arrival",
    name: "Safe Arrival at NMACC",
    text: "Safe Arrival Alert: Children from {ngoName} have arrived safely at NMACC. Actual Turnout: {actualChildren} children. Roster completed and reconciled."
  },
  {
    id: "t-turnout-variance",
    name: "Turnout Variance Flag",
    text: "IMPORTANT: Variance flag raised for {ngoName}. Committed attendance was {committedChildren}, but actual turnout is {actualChildren} children. (Difference: {gap} children). Review notes: '{notes}'"
  },
  {
    id: "t-session-start",
    name: "Session Coordination Update",
    text: "RF Coordination Update: NGO {ngoName} has entered the museum area. Proceeding to {sessionName} ({sessionLocation}) starting now. Coordinator: {coordinatorName}."
  }
];

function renderWhatsAppTab() {
  // Populate template options
  const tempSelect = document.getElementById("waTemplateSelect");
  if (tempSelect.options.length <= 1) {
    tempSelect.innerHTML = '<option value="">-- Select Template --</option>' + MESSAGE_TEMPLATES.map(t => `
      <option value="${t.id}">${t.name}</option>
    `).join('');
  }

  // Populate NGO/Bus options
  const targetSelect = document.getElementById("waTargetSelect");
  targetSelect.innerHTML = '<option value="">-- Select Target NGO --</option>' + state.ngos.map(ngo => `
    <option value="${ngo.id}">${ngo.name} Event Details</option>
  `).join('');

  updateWhatsAppMessagePreview();
}

function updateWhatsAppMessagePreview() {
  const templateId = document.getElementById("waTemplateSelect").value;
  const ngoId = document.getElementById("waTargetSelect").value;
  const bubble = document.getElementById("waPreviewBubble");
  const sendBtn = document.getElementById("btnSendWa");

  if (!templateId || !ngoId) {
    bubble.textContent = "Please select both a message template and a target NGO above to generate a message preview.";
    sendBtn.disabled = true;
    return;
  }

  const template = MESSAGE_TEMPLATES.find(t => t.id === templateId);
  const ngo = state.ngos.find(n => n.id === ngoId);
  const bus = state.buses.find(b => b.assignedNgoId === ngoId) || {
    name: "N/A", licensePlate: "N/A", driverName: "N/A", driverContact: "N/A", volunteerName: "N/A"
  };
  const session = state.eventData.sessions[0] || { name: "N/A", location: "N/A" };

  let message = template.text
    .replace(/{ngoName}/g, ngo.name)
    .replace(/{committedChildren}/g, ngo.committedChildren)
    .replace(/{actualChildren}/g, ngo.actualChildren)
    .replace(/{gap}/g, ngo.committedChildren - ngo.actualChildren)
    .replace(/{notes}/g, ngo.notes || "None")
    .replace(/{coordinatorName}/g, ngo.coordinator)
    .replace(/{busName}/g, bus.name)
    .replace(/{driverName}/g, bus.driverName)
    .replace(/{driverContact}/g, bus.driverContact)
    .replace(/{volunteerName}/g, bus.volunteerName)
    .replace(/{sessionName}/g, session.name)
    .replace(/{sessionLocation}/g, session.location);

  bubble.textContent = message;
  sendBtn.disabled = false;
  
  // Cache generated message on buttons
  sendBtn.setAttribute("data-message", message);
  sendBtn.setAttribute("data-mobile", ngo.mobile);
}

// ------------------------------------------------------------
// MODAL DIALOG HANDLERS
// ------------------------------------------------------------
let activeEditNgoId = null;
let activeChecklistCatIdx = null;

function openEditNgoModal(ngoId) {
  activeEditNgoId = ngoId;
  const ngo = state.ngos.find(n => n.id === ngoId);
  if (!ngo) return;

  document.getElementById("editNgoName").textContent = ngo.name;
  document.getElementById("editNgoCommitted").value = ngo.committedChildren;
  document.getElementById("editNgoActual").value = ngo.actualChildren;
  document.getElementById("editNgoStatus").value = ngo.status;
  document.getElementById("editNgoNotes").value = ngo.notes || "";

  document.getElementById("editNgoModal").classList.add("active");
}

function closeEditNgoModal() {
  document.getElementById("editNgoModal").classList.remove("active");
  activeEditNgoId = null;
}

function openAddNgoModal() {
  document.getElementById("addNgoForm").reset();
  document.getElementById("addNgoModal").classList.add("active");
}

function closeAddNgoModal() {
  document.getElementById("addNgoModal").classList.remove("active");
}

function openAddTaskModal(catIdx) {
  activeChecklistCatIdx = catIdx;
  document.getElementById("addTaskForm").reset();
  document.getElementById("addTaskCategory").textContent = state.checklists[catIdx].category;
  document.getElementById("addTaskModal").classList.add("active");
}

function closeAddTaskModal() {
  document.getElementById("addTaskModal").classList.remove("active");
  activeChecklistCatIdx = null;
}

function openAddContactModal() {
  document.getElementById("addContactForm").reset();
  document.getElementById("addContactModal").classList.add("active");
}

function closeAddContactModal() {
  document.getElementById("addContactModal").classList.remove("active");
}

// ------------------------------------------------------------
// FORM SUBMISSION & DATA ACTIONS
// ------------------------------------------------------------
function setupEventHandlers() {
  // Edit NGO Form Submit
  document.getElementById("editNgoForm").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!activeEditNgoId) return;

    const ngoIdx = state.ngos.findIndex(n => n.id === activeEditNgoId);
    if (ngoIdx !== -1) {
      state.ngos[ngoIdx].committedChildren = parseInt(document.getElementById("editNgoCommitted").value) || 0;
      state.ngos[ngoIdx].actualChildren = parseInt(document.getElementById("editNgoActual").value) || 0;
      
      const newStatus = document.getElementById("editNgoStatus").value;
      state.ngos[ngoIdx].status = newStatus;
      state.ngos[ngoIdx].notes = document.getElementById("editNgoNotes").value;

      // Automatically sync assigned bus status
      const busIdx = state.buses.findIndex(b => b.assignedNgoId === activeEditNgoId);
      if (busIdx !== -1 && newStatus === "Arrived") {
        state.buses[busIdx].status = "Arrived";
        state.buses[busIdx].lastUpdated = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      }

      saveData();
      renderDashboard();
      renderNgosTab();
      renderWhatsAppTab();
      closeEditNgoModal();
      showToast("NGO data successfully updated!");
    }
  });

  // Add NGO Form Submit
  document.getElementById("addNgoForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const newNgo = {
      id: `ngo-${Date.now()}`,
      name: document.getElementById("addNgoName").value,
      coordinator: document.getElementById("addNgoCoordinator").value,
      mobile: document.getElementById("addNgoMobile").value,
      address: document.getElementById("addNgoAddress").value,
      committedChildren: parseInt(document.getElementById("addNgoCommitted").value) || 0,
      actualChildren: 0,
      status: "En Route to NGO",
      notes: document.getElementById("addNgoNotes").value
    };

    state.ngos.push(newNgo);
    saveData();
    renderDashboard();
    renderNgosTab();
    renderWhatsAppTab();
    closeAddNgoModal();
    showToast("New NGO registered successfully!");
  });

  // Add Checklist Task Form Submit
  document.getElementById("addTaskForm").addEventListener("submit", (e) => {
    e.preventDefault();
    if (activeChecklistCatIdx === null) return;

    const newTask = {
      id: `task-${Date.now()}`,
      task: document.getElementById("addTaskText").value,
      checked: false
    };

    state.checklists[activeChecklistCatIdx].items.push(newTask);
    saveData();
    renderChecklistsTab();
    renderDashboard();
    closeAddTaskModal();
    showToast("Planning task added successfully!");
  });

  // Add Contact Form Submit
  document.getElementById("addContactForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const newContact = {
      id: `contact-${Date.now()}`,
      name: document.getElementById("addContactName").value,
      role: document.getElementById("addContactRole").value,
      department: document.getElementById("addContactDept").value,
      phone: document.getElementById("addContactPhone").value,
      email: document.getElementById("addContactEmail").value
    };

    state.contacts.push(newContact);
    saveData();
    renderContactsTab();
    closeAddContactModal();
    showToast("Contact added to registry!");
  });

  // WhatsApp Change Listeners
  document.getElementById("waTemplateSelect").addEventListener("change", updateWhatsAppMessagePreview);
  document.getElementById("waTargetSelect").addEventListener("change", updateWhatsAppMessagePreview);

  // Send WhatsApp Action
  document.getElementById("btnSendWa").addEventListener("click", function() {
    const message = this.getAttribute("data-message");
    const mobile = this.getAttribute("data-mobile");
    if (!message) return;

    // Create a clean URL encoded text
    const cleanMobile = mobile.replace(/[^0-9+]/g, '');
    const waUrl = `https://wa.me/${cleanMobile}?text=${encodeURIComponent(message)}`;
    
    // Open in a new tab
    window.open(waUrl, '_blank');
    showToast("WhatsApp broadcast page opened!");
  });

  // Copy Message Action
  document.getElementById("btnCopyWa").addEventListener("click", () => {
    const bubble = document.getElementById("waPreviewBubble");
    navigator.clipboard.writeText(bubble.textContent).then(() => {
      showToast("Message copied to clipboard!");
    }).catch(err => {
      showToast("Failed to copy message.");
    });
  });
}

function updateBusStatus(busId, status) {
  const busIdx = state.buses.findIndex(b => b.id === busId);
  if (busIdx !== -1) {
    state.buses[busIdx].status = status;
    state.buses[busIdx].lastUpdated = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    
    // Auto-update matched NGO status if Bus is marked Arrived
    const assignedNgoId = state.buses[busIdx].assignedNgoId;
    const ngoIdx = state.ngos.findIndex(n => n.id === assignedNgoId);
    if (ngoIdx !== -1) {
      if (status === "Arrived") {
        state.ngos[ngoIdx].status = "Arrived";
      } else if (status === "En Route to NMACC") {
        state.ngos[ngoIdx].status = "En Route to NMACC";
      } else if (status === "En Route to NGO") {
        state.ngos[ngoIdx].status = "En Route to NGO";
      }
    }

    saveData();
    renderDashboard();
    renderNgosTab();
    renderWhatsAppTab();
    showToast(`${state.buses[busIdx].name} status updated to: ${status}`);
  }
}

// ------------------------------------------------------------
// INTERACTIVE TOAST NOTIFICATIONS
// ------------------------------------------------------------
function showToast(message) {
  // Check if a toast container already exists
  let toastContainer = document.getElementById("toastContainer");
  if (!toastContainer) {
    toastContainer = document.createElement("div");
    toastContainer.id = "toastContainer";
    toastContainer.setAttribute("style", "position: fixed; bottom: 20px; right: 20px; z-index: 10000; display:flex; flex-direction:column; gap:0.5rem;");
    document.body.appendChild(toastContainer);
  }

  const toast = document.createElement("div");
  toast.setAttribute("style", "background: rgba(30, 41, 59, 0.95); border: 1px solid var(--card-border); color: white; padding: 1rem 1.5rem; border-radius: 12px; font-weight: 500; font-size: 0.9rem; min-width: 250px; box-shadow: 0 10px 25px rgba(0,0,0,0.5); backdrop-filter: blur(8px); display:flex; align-items:center; gap:0.75rem; transform: translateY(20px); opacity: 0; transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);");
  toast.innerHTML = `<i class="fas fa-info-circle" style="color:var(--accent-blue);"></i> <span>${message}</span>`;
  
  toastContainer.appendChild(toast);

  // Trigger animation after adding
  setTimeout(() => {
    toast.style.transform = "translateY(0)";
    toast.style.opacity = "1";
  }, 10);

  // Remove toast after 4 seconds
  setTimeout(() => {
    toast.style.transform = "translateY(20px)";
    toast.style.opacity = "0";
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 4000);
}

// Global functions exposed to window for onclick attributes in templates
window.openEditNgoModal = openEditNgoModal;
window.closeEditNgoModal = closeEditNgoModal;
window.openAddNgoModal = openAddNgoModal;
window.closeAddNgoModal = closeAddNgoModal;
window.openAddTaskModal = openAddTaskModal;
window.closeAddTaskModal = closeAddTaskModal;
window.openAddContactModal = openAddContactModal;
window.closeAddContactModal = closeAddContactModal;
window.updateBusStatus = updateBusStatus;
window.toggleChecklistItem = toggleChecklistItem;
