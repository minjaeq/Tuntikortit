// Haetaan kaikki tarvittavat HTML-elementit
const mainView = document.getElementById('main-view');
const addView = document.getElementById('add-view');
const cardView = document.getElementById('card-view');

const searchInput = document.getElementById('search-input');
const addCustomerBtn = document.getElementById('add-customer-btn');
const customerList = document.getElementById('customer-list');

const newNameInput = document.getElementById('new-name');
const newCreditsInput = document.getElementById('new-credits');
const saveCustomerBtn = document.getElementById('save-customer-btn');
const cancelAddBtn = document.getElementById('cancel-add-btn');

const backBtn = document.getElementById('back-btn');
const cardName = document.getElementById('card-name');
const cardCredits = document.getElementById('card-credits');
const useCreditBtn = document.getElementById('use-credit-btn');
const undoBtn = document.getElementById('undo-btn');
const add5Btn = document.getElementById('add-5-btn');
const add10Btn = document.getElementById('add-10-btn');
const historyList = document.getElementById('history-list');
const deleteCustomerBtn = document.getElementById('delete-customer-btn');
// Ladataan asiakkaat selaimen muistista (tai tyhjä lista, jos ensimmäinen kerta)
let customers = JSON.parse(localStorage.getItem('tuntikortit')) || [];
const exportBtn = document.getElementById('export-btn');
const importBtn = document.getElementById('import-btn');
const importFileInput = document.getElementById('import-file');
let currentCustomerId = null;

// Tallennusfunktio
function saveData() {
    localStorage.setItem('tuntikortit', JSON.stringify(customers));
}

// Näkymän vaihto
function showView(viewToShow) {
    mainView.classList.add('hidden');
    addView.classList.add('hidden');
    cardView.classList.add('hidden');
    viewToShow.classList.remove('hidden');
}

// Asiakaslistan piirtäminen ruudulle
function renderList() {
    const filter = searchInput.value.toLowerCase();
    customerList.innerHTML = '';

    const filtered = customers.filter(c => c.name.toLowerCase().includes(filter));

    filtered.forEach(customer => {
        const card = document.createElement('div');
        card.className = 'customer-card';

        if (customer.credits === 0) {
            card.classList.add('empty');
        } else if (customer.credits <= 2) {
            card.classList.add('low');
        }

        card.innerHTML = `
            <span>${customer.name}</span>
            <strong>${customer.credits}</strong>
        `;

        card.addEventListener('click', () => openCard(customer.id));
        customerList.appendChild(card);
    });
}

// Yksittäisen kortin avaaminen
function openCard(id) {
    currentCustomerId = id;
    const customer = customers.find(c => c.id === id);
    if (!customer) return;

    cardName.textContent = customer.name;
    cardCredits.textContent = customer.credits;

    historyList.innerHTML = '';
    customer.history.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        historyList.appendChild(li);
    });

    showView(cardView);
}

// Apufunktio päivämäärän muotoiluun
function getDateString() {
    const now = new Date();
    return `${now.getDate()}.${now.getMonth() + 1}.${now.getFullYear()}`;
}

// --- Napit ---

// Hakukenttä
searchInput.addEventListener('input', renderList);

// Siirry uuden asiakkaan lisäykseen
addCustomerBtn.addEventListener('click', () => {
    newNameInput.value = '';
    newCreditsInput.value = '10';
    showView(addView);
});

// Peruuta lisäys
cancelAddBtn.addEventListener('click', () => {
    showView(mainView);
});

// Tallenna uusi asiakas
saveCustomerBtn.addEventListener('click', () => {
    const name = newNameInput.value.trim();
    const credits = parseInt(newCreditsInput.value) || 0;

    if (!name) return;

    const newCustomer = {
        id: Date.now(),
        name: name,
        credits: credits,
        history: [`${getDateString()} luotu kortti (${credits} krt)`]
    };

    customers.push(newCustomer);
    saveData();
    renderList();
    showView(mainView);
});

// Takaisin listaan
backBtn.addEventListener('click', () => {
    renderList();
    showView(mainView);
});

// -1 tunti (käytetty)
useCreditBtn.addEventListener('click', () => {
    const customer = customers.find(c => c.id === currentCustomerId);
    if (!customer || customer.credits <= 0) return;

    customer.credits -= 1;
    customer.history.unshift(`${getDateString()} käytetty 1 kerta`);
    saveData();
    openCard(currentCustomerId);
});

// Peru viimeisin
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

// Lisää +5
add5Btn.addEventListener('click', () => {
    const customer = customers.find(c => c.id === currentCustomerId);
    if (!customer) return;

    customer.credits += 5;
    customer.history.unshift(`${getDateString()} lisätty +5 kertaa`);
    saveData();
    openCard(currentCustomerId);
});

// Lisää +10
add10Btn.addEventListener('click', () => {
    const customer = customers.find(c => c.id === currentCustomerId);
    if (!customer) return;

    customer.credits += 10;
    customer.history.unshift(`${getDateString()} lisätty +10 kertaa`);
    saveData();
    openCard(currentCustomerId);
});

// Käynnistetään lista heti sivun latautuessa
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
renderList();