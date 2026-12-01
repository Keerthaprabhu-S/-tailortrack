let customersData = [];
let editingId = null;


async function loadCustomers() {
    customersData = await fetchData("customers");
    renderCustomers(customersData);
}


function renderCustomers(data) {

    const tbody = document.querySelector(
        "#customers-table tbody"
    );

    tbody.innerHTML = "";

    data.forEach(customer => {

        const row = document.createElement("tr");

        [customer.name, customer.phone, customer.address]
            .forEach(value => {
                const td = document.createElement("td");
                td.textContent = value ?? "";
                row.appendChild(td);
            });

        const actions = document.createElement("td");

        actions.innerHTML = `
            <div class="action-buttons">

                <button class="measurement-btn"
                    onclick="openMeasurements(${customer.id})">
                    Measurements
                </button>

                <button class="edit-btn"
                    onclick="editCustomer(${customer.id})">
                    Edit
                </button>

                <button class="delete-btn"
                    onclick="deleteCustomer(${customer.id})">
                    Delete
                </button>

            </div>
        `;

        row.appendChild(actions);
        tbody.appendChild(row);
    });
}


/* OPEN CUSTOMER MEASUREMENTS */

function openMeasurements(customerId) {

    window.location.href =
        `measurements.html?customer=${customerId}`;

}


/* ADD OR UPDATE CUSTOMER */

async function addCustomer() {

    const name = document.getElementById(
        "customer-name"
    ).value.trim();

    const phone = document.getElementById(
        "customer-phone"
    ).value.trim();

    const address = document.getElementById(
        "customer-address"
    ).value.trim();

    if (!name || !phone || !address) {

        alert("Fill all fields");
        return;

    }

    if (editingId) {

        await updateData(
            "customers",
            editingId,
            {
                name,
                phone,
                address
            }
        );

        editingId = null;

        document.getElementById(
            "add-customer-btn"
        ).textContent = "+ Add Customer";

    } else {

        await createData(
            "customers",
            {
                name,
                phone,
                address
            }
        );

    }

    clearForm();
    loadCustomers();

}


/* EDIT CUSTOMER */

function editCustomer(id) {

    const customer = customersData.find(
        c => c.id === id
    );

    if (!customer) {
        return;
    }

    editingId = id;

    document.getElementById(
        "customer-name"
    ).value = customer.name;

    document.getElementById(
        "customer-phone"
    ).value = customer.phone;

    document.getElementById(
        "customer-address"
    ).value = customer.address;

    document.getElementById(
        "add-customer-btn"
    ).textContent = "Update Customer";

}


/* DELETE CUSTOMER */

async function deleteCustomer(id) {

    const confirmDelete = confirm(
        "Delete this customer?"
    );

    if (!confirmDelete) {
        return;
    }

    await deleteData(
        "customers",
        id
    );

    editingId = null;

    clearForm();

    document.getElementById(
        "add-customer-btn"
    ).textContent = "+ Add Customer";

    loadCustomers();

}


/* CLEAR FORM */

function clearForm() {

    document.getElementById(
        "customer-name"
    ).value = "";

    document.getElementById(
        "customer-phone"
    ).value = "";

    document.getElementById(
        "customer-address"
    ).value = "";

}


/* INITIALIZE PAGE */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        document.getElementById(
            "add-customer-btn"
        ).addEventListener(
            "click",
            addCustomer
        );

        document.getElementById(
            "customer-search"
        ).addEventListener(
            "input",
            function () {

                const keyword = this.value
                    .trim()
                    .toLowerCase();

                const filtered = customersData.filter(
                    customer =>
                        customer.name
                            .toLowerCase()
                            .includes(keyword) ||

                        String(customer.phone ?? "")
                            .includes(keyword)
                );

                renderCustomers(filtered);

            }
        );

        loadCustomers();

    }
);