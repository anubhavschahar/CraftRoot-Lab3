const STORAGE_KEY = 'craftroots_demo_leads';

const sampleLeads = {
  priya: {
    name: 'Priya Sharma',
    email: 'priya@example.com',
    phone: '9876543210',
    city: 'Bangalore',
    destination: 'Jaipur',
    craft_interest: 'Block Printing',
    preferred_date: '2026-07-20',
    group_size: 2,
    budget: 2500,
    message: 'I want a beginner friendly workshop this weekend.'
  },
  ananya: {
    name: 'Ananya Reddy',
    email: 'ananya@example.com',
    phone: '9876543211',
    city: 'Hyderabad',
    destination: 'Rajasthan',
    craft_interest: 'Pottery',
    preferred_date: '2026-07-20',
    group_size: 6,
    budget: 3000,
    message: 'I am planning a family trip with my parents and niece. Safety, hygiene and accessibility are important.'
  },
  rahul: {
    name: 'Rahul Mehta',
    email: 'rahul@example.com',
    phone: '9876543212',
    city: 'Delhi',
    destination: 'Jaipur',
    craft_interest: 'Blue Pottery',
    preferred_date: '2026-07-25',
    group_size: 20,
    budget: 3500,
    message: 'We want to organize a corporate team offsite craft workshop for 20 people.'
  }
};

function getStoredLeads() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch (error) {
    return [];
  }
}

function setStoredLeads(leads) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(leads));
}

function saveLead(record) {
  const leads = getStoredLeads();
  leads.unshift(record);
  setStoredLeads(leads.slice(0, 30));
}

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>'"]/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    "'": '&#39;',
    '"': '&quot;'
  }[character]));
}

function predictLocalRoute(lead) {
  const text = `${lead.user_type || ''} ${lead.message || ''}`.toLowerCase();
  const groupSize = Number(lead.group_size || 0);
  const budget = Number(lead.budget || lead.budget_per_person || 0);
  let route = 'Traveler Success';
  let reason = 'Standard traveler workshop inquiry';
  let score = 20;

  if (groupSize >= 8) score += 30;
  if (budget >= 3000) score += 15;
  if (text.includes('weekend') || text.includes('tomorrow') || text.includes('today')) score += 20;

  const enterpriseWords = ['corporate', 'team', 'offsite', 'school', 'college', 'group'];
  const familyWords = ['family', 'parents', 'children', 'kids', 'elderly', 'wheelchair', 'accessibility', 'anniversary', 'hygiene'];
  const culturalWords = ['journalist', 'photograph', 'research', 'full day', 'language', 'translator', 'cultural'];
  const partnerWords = ['sourcing', 'designer', 'partnership', 'collaboration', 'sustainable', 'supply chain', 'bulk'];

  if (groupSize >= 10 || enterpriseWords.some((word) => text.includes(word))) {
    route = 'Revenue / Enterprise Team';
    reason = 'High-value group or corporate booking request';
    score += 30;
  } else if (familyWords.some((word) => text.includes(word))) {
    route = 'Customer Success';
    reason = 'Family/safety/accessibility planning requirement';
    score += 10;
  } else if (culturalWords.some((word) => text.includes(word))) {
    route = 'Cultural Experience Specialist';
    reason = 'Deep cultural or international traveler support needed';
  } else if (partnerWords.some((word) => text.includes(word))) {
    route = 'Partnerships Team';
    reason = 'Potential B2B or ethical sourcing opportunity';
    score += 25;
  }

  return {
    route,
    reason,
    score,
    priority: score >= 70 ? 'High' : score >= 40 ? 'Medium' : 'Low',
    next_action: route === 'Revenue / Enterprise Team' ? 'Create enterprise follow-up task.' : 'Create team task and send acknowledgement.'
  };
}

function fillFormWithLead(form, lead) {
  Object.entries(lead).forEach(([key, value]) => {
    const field = form.elements[key];
    if (field) field.value = value;
  });
}

function collectFormData(form) {
  const data = Object.fromEntries(new FormData(form).entries());
  data.group_size = Number(data.group_size || 0);
  data.budget = Number(data.budget || 0);
  return data;
}

function renderResult(container, record) {
  const result = record.automation_result || predictLocalRoute(record.lead || record);
  const lead = record.lead || record;
  container.innerHTML = `
    <div class="route-badge ${String(result.priority || '').toLowerCase()}">${escapeHTML(result.priority || 'Medium')} priority</div>
    <h3>${escapeHTML(lead.name)} → ${escapeHTML(result.route)}</h3>
    <p>${escapeHTML(result.reason)}</p>
    <div class="result-meta">
      <span><strong>Score:</strong> ${escapeHTML(result.score || '-')}</span>
      <span><strong>Craft:</strong> ${escapeHTML(lead.craft_interest)}</span>
      <span><strong>Group:</strong> ${escapeHTML(lead.group_size)}</span>
      <span><strong>Destination:</strong> ${escapeHTML(lead.destination)}</span>
    </div>
    <p class="form-help"><strong>Next action:</strong> ${escapeHTML(result.next_action || 'Create team task and follow up.')}</p>
  `;
  container.classList.remove('hidden');
}

async function handleLeadSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const statusBox = document.querySelector('#statusBox');
  const resultCard = document.querySelector('#resultCard');
  const data = collectFormData(form);
  const webhookUrl = data.webhookUrl;
  delete data.webhookUrl;

  statusBox.className = 'status-box loading';
  statusBox.textContent = 'Sending lead to n8n workflow...';

  let record;

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    const text = await response.text();
    let responseJson;
    try {
      responseJson = text ? JSON.parse(text) : {};
    } catch (error) {
      responseJson = { raw_response: text };
    }

    if (!response.ok) {
      throw new Error(responseJson.message || `n8n returned ${response.status}`);
    }

    record = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      created_at: new Date().toISOString(),
      source: 'CraftRoots landing page form',
      lead: data,
      n8n_status: 'success',
      automation_result: responseJson.automation_result || predictLocalRoute(data),
      n8n_response: responseJson
    };

    statusBox.className = 'status-box success';
    statusBox.innerHTML = 'Success: lead sent to n8n and saved to the visible pipeline.';
  } catch (error) {
    record = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      created_at: new Date().toISOString(),
      source: 'CraftRoots landing page form',
      lead: data,
      n8n_status: 'local-preview',
      error_message: error.message,
      automation_result: predictLocalRoute(data)
    };

    statusBox.className = 'status-box warning';
    statusBox.innerHTML = `Local preview saved. n8n response was not readable: ${escapeHTML(error.message)}. Check n8n Executions for server-side proof.`;
  }

  saveLead(record);
  renderResult(resultCard, record);
}

function setupLeadForm() {
  const form = document.querySelector('#leadForm');
  if (!form) return;

  document.querySelectorAll('[data-sample]').forEach((button) => {
    button.addEventListener('click', () => {
      const lead = sampleLeads[button.dataset.sample];
      if (lead) fillFormWithLead(form, lead);
    });
  });

  form.addEventListener('submit', handleLeadSubmit);

  const clearButton = document.querySelector('#clearLeads');
  if (clearButton) {
    clearButton.addEventListener('click', () => {
      setStoredLeads([]);
      const statusBox = document.querySelector('#statusBox');
      const resultCard = document.querySelector('#resultCard');
      statusBox.className = 'status-box waiting';
      statusBox.textContent = 'Local demo leads cleared.';
      resultCard.classList.add('hidden');
      resultCard.innerHTML = '';
    });
  }
}

function getRouteClass(route) {
  const value = String(route || '').toLowerCase();
  if (value.includes('enterprise') || value.includes('revenue')) return 'enterprise';
  if (value.includes('customer')) return 'customer';
  if (value.includes('cultural')) return 'cultural';
  if (value.includes('partnership')) return 'partnership';
  return 'traveler';
}

function renderPipeline() {
  const grid = document.querySelector('#pipelineGrid');
  const empty = document.querySelector('#emptyPipeline');
  if (!grid || !empty) return;

  const leads = getStoredLeads();
  const total = document.querySelector('#totalLeads');
  const high = document.querySelector('#highPriority');
  const enterprise = document.querySelector('#enterpriseLeads');

  total.textContent = String(leads.length);
  high.textContent = String(leads.filter((record) => (record.automation_result || {}).priority === 'High').length);
  enterprise.textContent = String(leads.filter((record) => String((record.automation_result || {}).route || '').includes('Enterprise')).length);

  if (!leads.length) {
    grid.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }

  empty.classList.add('hidden');
  grid.innerHTML = leads.map((record) => {
    const lead = record.lead || record;
    const result = record.automation_result || predictLocalRoute(lead);
    return `
      <article class="pipeline-card ${getRouteClass(result.route)}">
        <div class="pipeline-top">
          <span class="route-badge ${String(result.priority || '').toLowerCase()}">${escapeHTML(result.priority || 'Medium')}</span>
          <span class="status-pill ${record.n8n_status === 'success' ? 'synced' : 'preview'}">${record.n8n_status === 'success' ? 'n8n synced' : 'local preview'}</span>
        </div>
        <h3>${escapeHTML(lead.name)}</h3>
        <p class="persona-role">${escapeHTML(lead.city)} → ${escapeHTML(lead.destination)} · ${escapeHTML(lead.craft_interest)}</p>
        <div class="pipeline-route">${escapeHTML(result.route)}</div>
        <p>${escapeHTML(result.reason)}</p>
        <div class="result-meta">
          <span><strong>Score:</strong> ${escapeHTML(result.score || '-')}</span>
          <span><strong>Group:</strong> ${escapeHTML(lead.group_size)}</span>
          <span><strong>Budget:</strong> ₹${escapeHTML(lead.budget || lead.budget_per_person || '-')}</span>
        </div>
        <p class="form-help"><strong>Message:</strong> ${escapeHTML(lead.message)}</p>
        <small>${new Date(record.created_at).toLocaleString()}</small>
      </article>
    `;
  }).join('');
}

function setupPipeline() {
  const seedButton = document.querySelector('#seedDemo');
  const clearButton = document.querySelector('#clearPipeline');

  if (seedButton) {
    seedButton.addEventListener('click', () => {
      const demoRecords = Object.values(sampleLeads).map((lead) => ({
        id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${lead.name}`,
        created_at: new Date().toISOString(),
        source: 'Seeded sample data',
        lead,
        n8n_status: 'local-preview',
        automation_result: predictLocalRoute(lead)
      }));
      setStoredLeads(demoRecords);
      renderPipeline();
    });
  }

  if (clearButton) {
    clearButton.addEventListener('click', () => {
      setStoredLeads([]);
      renderPipeline();
    });
  }

  renderPipeline();
}

setupLeadForm();
setupPipeline();
