// Haetaan kaikki tarvittavat HTML-elementit
const mainView = document.getElementById('main-view');
const addView = document.getElementById('add-view');
const cardView = document.getElementById('card-view');

const searchInput = document.getElementById('search-input');
const addCustomerBtn = document.getElementById('add-customer-btn');
const customerList = document.getElementById('customer-list');

const newNameInput = document.getElementById('new-name');
const newCardTypeSelect = document.getElementById('new-card-type');
const newCreditsInput = document.getElementById('new-credits');
const saveCustomerBtn = document.getElementById('save-customer-btn');
const cancelAddBtn = document.getElementById('cancel-add-btn');

const backBtn = document.getElementById('back-btn');
const cardName = document.getElementById('card-name');
const cardCredits = document.getElementById('card-credits');
const creditsDisplay = document.querySelector('.credits-display');

const creditsControls = document.getElementById('credits-controls');
const useCreditBtn = document.getElementById('use-credit-btn');
const undoBtn = document.getElementById('undo-btn');
const add5Btn = document.getElementById('add-5-btn');
const add10Btn = document.getElementById('add-10-btn');

const timeControls = document.getElementById('time-controls');
const logVisitBtn = document.getElementById('log-visit-btn');
const extend1mBtn = document.getElementById('extend-1m-btn');
const extend3mBtn = document.getElementById('extend-3m-btn');

const historyList = document.getElementById('history-list');
const deleteCustomerBtn = document.getElementById('delete-customer-btn');

const exportBtn = document.getElementById('export-btn');
const importBtn = document.getElementById('import-btn');
const importFileInput = document.getElementById('import-file');

// Ladataan asiakkaat selaimen muistista
let customers = JSON.parse(localStorage.getItem('tuntikortit')) || [];
let currentCustomerId = null;

function saveData() {
    localStorage.setItem('tuntikortit', JSON.stringify(customers));
}

function showView(viewToShow) {
    mainView.classList.add('hidden');
    addView.classList.add('hidden');
    cardView.classList.add('hidden');
    viewToShow.classList.remove('hidden');
}

// Apufunktiot päivämäärille
function getDateString(dateObj = new Date()) {
    return `${dateObj.getDate()}.${dateObj.getMonth() + 1}.${dateObj.getFullYear()}`;
}

function formatIsoDate(isoStr) {
    const d = new Date(isoStr);
    return getDateString(d);
}

function addMonths(baseDate, months) {
    const d = new Date(baseDate);
    d.setMonth(d.getMonth() + months);
    return d.toISOString();
}

function daysUntil(isoStr) {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const target = new Date(isoStr);
    target.setHours(0, 0, 0, 0);
    return Math.ceil((target - now) / (1000 * 60 * 60 * 24));
}

// Näytä/piilota kertamääräkenttä valitun korttityypin mukaan
newCardTypeSelect.addEventListener('change', () => {
    if (newCardTypeSelect.value === 'credits') {
        newCreditsInput.classList.remove('hidden');
    } else {
        newCreditsInput.classList.add('hidden');
    }
});

// Asiakaslistan piirtäminen ruudulle
function renderList() {
    const filter = searchInput.value.toLowerCase();
    customerList.innerHTML = '';

    const filtered = customers.filter(c => c.name.toLowerCase().includes(filter));

    filtered.forEach(customer => {
        const card = document.createElement('div');
        card.className = 'customer-card';
        const type = customer.type || 'credits';

        if (type === 'credits') {
            if (customer.credits === 0) {
                card.classList.add('empty');
            } else if (customer.credits <= 2) {
                card.classList.add('low');
            }
            card.innerHTML = `
                <span>${customer.name}</span>
                <strong>${customer.credits} krt</strong>
            `;
        } else {
            const daysLeft = daysUntil(customer.expiresAt);
            if (daysLeft < 0) {
                card.classList.add('empty');
            } else if (daysLeft <= 7) {
                card.classList.add('low');
            }
            card.innerHTML = `
                <span>${customer.name}</span>
                <strong>${daysLeft < 0 ? 'Umpeutunut' : formatIsoDate(customer.expiresAt)}</strong>
            `;
        }

        card.addEventListener('click', () => openCard(customer.id));
        customerList.appendChild(card);
    });
}

// Yksittäisen kortin avaaminen
function openCard(id) {
    currentCustomerId = id;
    const customer = customers.find(c => c.id === id);
    if (!customer) return;

    const type = customer.type || 'credits';
    cardName.textContent = customer.name;

    if (type === 'credits') {
        creditsDisplay.innerHTML = `<span id="card-credits">${customer.credits}</span> kertaa jäljellä`;
        creditsControls.classList.remove('hidden');
        timeControls.classList.add('hidden');
    } else {
        const daysLeft = daysUntil(customer.expiresAt);
        const statusText = daysLeft < 0 ? 'Kortti on umpeutunut' : `Voimassa ${formatIsoDate(customer.expiresAt)} asti`;
        creditsDisplay.innerHTML = `<span id="card-credits" style="font-size: 28px;">${formatIsoDate(customer.expiresAt)}</span> ${daysLeft < 0 ? '(Umpeutunut)' : `(${daysLeft} pv jäljellä)`}`;
        creditsControls.classList.add('hidden');
        timeControls.classList.remove('hidden');
    }

    historyList.innerHTML = '';
    customer.history.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        historyList.appendChild(li);
    });

    showView(cardView);
}

// --- Napit ---

searchInput.addEventListener('input', renderList);

addCustomerBtn.addEventListener('click', () => {
    newNameInput.value = '';
    newCardTypeSelect.value = 'credits';
    newCreditsInput.value = '10';
    newCreditsInput.classList.remove('hidden');
    showView(addView);
});

cancelAddBtn.addEventListener('click', () => {
    showView(mainView);
});

saveCustomerBtn.addEventListener('click', () => {
    const name = newNameInput.value.trim();
    if (!name) return;

    const type = newCardTypeSelect.value;
    let newCustomer;

    if (type === 'credits') {
        const credits = parseInt(newCreditsInput.value) || 0;
        newCustomer = {
            id: Date.now(),
            name: name,
            type: 'credits',
            credits: credits,
            history: [`${getDateString()} luotu kertakortti (${credits} krt)`]
        };
    } else {
        const months = type === 'month1' ? 1 : 3;
        const expiresAt = addMonths(new Date(), months);
        newCustomer = {
            id: Date.now(),
            name: name,
            type: 'time',
            expiresAt: expiresAt,
            history: [`${getDateString()} luotu ${months} kk kortti (voimassa ${formatIsoDate(expiresAt)} asti)`]
        };
    }

    customers.push(newCustomer);
    saveData();
    renderList();
    showView(mainView);
});

backBtn.addEventListener('click', () => {
    renderList();
    showView(mainView);
});

// Kertakortin napit
useCreditBtn.addEventListener('click', () => {
    const customer = customers.find(c => c.id === currentCustomerId);
    if (!customer || customer.credits <= 0) return;

    customer.credits -= 1;
    customer.history.unshift(`${getDateString()} käytetty 1 kerta`);
    saveData();
    openCard(currentCustomerId);
});

undoBtn.addEventListener('click', () => {
    const customer = customers.find(c => c.id === currentCustomerId);
    if (!customer || customer.history.length === 0) return;

    const last = customer.history[0];
    if (last.includes('käytetty 1 kerta')) {
        customer.credits += 1;
        customer.history.shift();
        saveData();
        openCard(currentCustomerId);
    }
});

add5Btn.addEventListener('click', () => {
    const customer = customers.find(c => c.id === currentCustomerId);
    if (!customer) return;

    customer.credits += 5;
    customer.history.unshift(`${getDateString()} lisätty +5 kertaa`);
    saveData();
    openCard(currentCustomerId);
});

add10Btn.addEventListener('click', () => {
    const customer = customers.find(c => c.id === currentCustomerId);
    if (!customer) return;

    customer.credits += 10;
    customer.history.unshift(`${getDateString()} lisätty +10 kertaa`);
    saveData();
    openCard(currentCustomerId);
});

// Aikakortin napit
logVisitBtn.addEventListener('click', () => {
    const customer = customers.find(c => c.id === currentCustomerId);
    if (!customer) return;

    customer.history.unshift(`${getDateString()} merkitty käynti`);
    saveData();
    openCard(currentCustomerId);
});

extend1mBtn.addEventListener('click', () => {
    const customer = customers.find(c => c.id === currentCustomerId);
    if (!customer) return;

    const base = daysUntil(customer.expiresAt) >= 0 ? new Date(customer.expiresAt) : new Date();
    customer.expiresAt = addMonths(base, 1);
    customer.history.unshift(`${getDateString()} jatkettu +1 kk (uusi päättyminen ${formatIsoDate(customer.expiresAt)})`);
    saveData();
    openCard(currentCustomerId);
});

extend3mBtn.addEventListener('click', () => {
    const customer = customers.find(c => c.id === currentCustomerId);
    if (!customer) return;

    const base = daysUntil(customer.expiresAt) >= 0 ? new Date(customer.expiresAt) : new Date();
    customer.expiresAt = addMonths(base, 3);
    customer.history.unshift(`${getDateString()} jatkettu +3 kk (uusi päättyminen ${formatIsoDate(customer.expiresAt)})`);
    saveData();
    openCard(currentCustomerId);
});

// Poista asiakas
deleteCustomerBtn.addEventListener('click', () => {
    const customer = customers.find(c => c.id === currentCustomerId);
    if (!customer) return;

    const confirmed = confirm(`Haluatko varmasti poistaa asiakkaan ${customer.name}?`);
    if (!confirmed) return;

    customers = customers.filter(c => c.id !== currentCustomerId);
    saveData();
    renderList();
    showView(mainView);
});

// Varmuuskopiointi
exportBtn.addEventListener('click', () => {
    const data = JSON.stringify(customers, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `tuntikortit-varmuuskopio-${getDateString()}.json`;
    a.click();

    URL.revokeObjectURL(url);
});

importBtn.addEventListener('click', () => {
    importFileInput.click();
});

importFileInput.addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const imported = JSON.parse(e.target.result);
            if (!Array.isArray(imported)) {
                alert('Tiedosto ei ole kelvollinen varmuuskopio.');
                return;
            }
            const confirmed = confirm(`Palautetaanko ${imported.length} asiakasta? Nykyinen lista korvataan.`);
            if (!confirmed) return;

            customers = imported;
            saveData();
            renderList();
            alert('Varmuuskopio palautettu!');
        } catch (err) {
            alert('Tiedoston lukeminen epäonnistui.');
        }
        importFileInput.value = '';
    };
    reader.readAsText(file);
});

renderList();