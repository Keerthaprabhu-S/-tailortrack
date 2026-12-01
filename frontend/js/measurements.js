
const API_BASE = "https://tailortrack-backend.onrender.com/api";

let dressTypes = [];
let customers = [];
let measurements = [];

let editingId = null;
let viewedMeasurement = null;

const $ = id => document.getElementById(id);


// ================================
// API REQUEST
// ================================

function getCookie(name) {
    const cookie = document.cookie
        .split("; ")
        .find(row => row.startsWith(name + "="));

    return cookie
        ? decodeURIComponent(cookie.substring(name.length + 1))
        : "";
}

async function apiRequest(endpoint, method = "GET", data = null) {

    const headers = {
        "Content-Type": "application/json"
    };

    if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
        headers["X-CSRFToken"] = getCookie("csrftoken");
    }

    const options = {
        method,
        headers,
        credentials: "include"
    };

    if (data !== null) {
        options.body = JSON.stringify(data);
    }

    const response = await fetch(
        `${API_BASE}/${endpoint}`,
        options
    );

    if (response.status === 401 ||
        response.status === 403) {

        throw new Error(
            "Authentication or CSRF verification failed."
        );
    }

    if (response.status === 204) {
        return null;
    }

    const result = await response.json();

    if (!response.ok) {
        throw new Error(JSON.stringify(result));
    }

    return result;
}


function getList(data) {
    return Array.isArray(data)
        ? data
        : data.results || [];
}


// ================================
// LOAD CUSTOMERS
// ================================

async function loadCustomers() {

    customers = getList(
        await apiRequest("customers/")
    );

    const select = $("customer-select");

    select.replaceChildren(
        new Option("Select customer", "")
    );

    customers.forEach(customer => {

        select.add(new Option(
            `${customer.name} - ${customer.phone || ""}`,
            customer.id
        ));
    });
}


// ================================
// LOAD DRESS TYPES
// ================================

async function loadDressTypes() {

    dressTypes = getList(
        await apiRequest("dress-types/")
    );

    const select = $("dress-type-select");
    const filter = $("dress-type-filter");

    const previousFilter = filter.value;

    select.replaceChildren(
        new Option("Select dress type", "")
    );

    filter.replaceChildren(
        new Option("All Dress Types", "")
    );

    dressTypes.forEach(dress => {

        select.add(new Option(
            dress.name,
            dress.id
        ));

        filter.add(new Option(
            dress.name,
            dress.id
        ));
    });

    select.add(new Option(
        "+ Add Custom Dress Type",
        "custom"
    ));

    filter.value = previousFilter;
}


// ================================
// GENERATE MEASUREMENT INPUTS
// ================================

function createMeasurementInput(name, value = "") {

    const wrapper = document.createElement("div");

    wrapper.className = "measurement-field";

    const label = document.createElement("label");

    label.textContent =
        `${name} (${$("measurement-unit").value})`;

    label.dataset.measurementLabel = name;

    const input = document.createElement("input");

    input.type = "number";
    input.step = "any";
    input.min = "0.01";
    input.placeholder = "Enter value";
    input.dataset.field = name;
    input.value = value;

    wrapper.append(label, input);

    $("measurement-fields").appendChild(wrapper);
}


function renderMeasurementFields(values = {}) {

    $("measurement-fields").replaceChildren();
    $("custom-measurement-fields").replaceChildren();

    const selected = $("dress-type-select").value;

    const isCustom = selected === "custom";

    $("custom-dress-section").hidden = !isCustom;
    $("custom-dress-name").required = isCustom;

    const dress = dressTypes.find(
        item => String(item.id) === selected
    );

    $("measurement-fields-title").textContent =
        dress
            ? `${dress.name} Measurements`
            : "Measurement Details";

    const fields = dress
        ? dress.measurement_fields
        : [];

    fields.forEach(field => {

        createMeasurementInput(
            field,
            values[field] ?? ""
        );
    });

    Object.entries(values).forEach(([name, value]) => {

        if (!fields.includes(name)) {
            addCustomField(name, value);
        }
    });
}


// ================================
// CUSTOM MEASUREMENT FIELDS
// ================================

function addCustomField(name = "", value = "") {

    const row = document.createElement("div");

    row.className = "custom-measurement-row";

    const nameWrapper = document.createElement("div");
    nameWrapper.className = "measurement-field";

    const nameLabel = document.createElement("label");
    nameLabel.textContent = "Measurement name";

    const nameInput = document.createElement("input");

    nameInput.type = "text";
    nameInput.className = "custom-field-name";
    nameInput.placeholder = "Field name";
    nameInput.maxLength = 100;
    nameInput.value = name;

    nameWrapper.append(nameLabel, nameInput);

    const valueWrapper = document.createElement("div");
    valueWrapper.className = "measurement-field";

    const valueLabel = document.createElement("label");

    valueLabel.className = "custom-value-label";

    valueLabel.textContent =
        `Value (${$("measurement-unit").value})`;

    const valueInput = document.createElement("input");

    valueInput.type = "number";
    valueInput.step = "any";
    valueInput.min = "0.01";
    valueInput.className = "custom-field-value";
    valueInput.value = value;

    valueWrapper.append(valueLabel, valueInput);

    const removeButton = document.createElement("button");

    removeButton.type = "button";
    removeButton.className = "delete-btn";
    removeButton.textContent = "Remove";

    removeButton.addEventListener("click", () => {
        row.remove();
    });

    row.append(
        nameWrapper,
        valueWrapper,
        removeButton
    );

    $("custom-measurement-fields").appendChild(row);
}


// ================================
// COLLECT MEASUREMENT VALUES
// ================================

function collectValues() {

    const values = Object.create(null);
    const names = new Set();

    function addValue(name, value) {

        name = name.trim();

        if (!name) {
            throw new Error("Enter a measurement name.");
        }

        if (names.has(name.toLowerCase())) {
            throw new Error(`Duplicate field: ${name}`);
        }

        names.add(name.toLowerCase());

        if (value === "") return;

        const number = Number(value);

        if (!Number.isFinite(number) || number <= 0) {

            throw new Error(
                `${name} must be greater than zero.`
            );
        }

        values[name] = number;
    }

    document.querySelectorAll(
        "#measurement-fields input"
    ).forEach(input => {

        addValue(
            input.dataset.field,
            input.value
        );
    });

    document.querySelectorAll(
        ".custom-measurement-row"
    ).forEach(row => {

        const name = row.querySelector(
            ".custom-field-name"
        ).value;

        const value = row.querySelector(
            ".custom-field-value"
        ).value;

        if (!name.trim() && value === "") return;

        addValue(name, value);
    });

    if (Object.keys(values).length === 0) {

        throw new Error(
            "Enter at least one measurement."
        );
    }

    return values;
}


// ================================
// ADD / UPDATE MEASUREMENT
// ================================

async function saveMeasurement(event) {

    event.preventDefault();

    const saveButton = $("save-measurement-btn");

    saveButton.disabled = true;

    try {

        const values = collectValues();

        const customerId = $("customer-select").value;

        const profileName = $("profile-name").value.trim();

        let dressTypeId = $("dress-type-select").value;

        if (!customerId || !dressTypeId || !profileName) {
            throw new Error("Complete the required fields.");
        }

        if (dressTypeId === "custom") {

            const dressName =
                $("custom-dress-name").value.trim();

            if (!dressName) {
                throw new Error("Enter a dress type name.");
            }

            const customDress = await apiRequest(
                "dress-types/",
                "POST",
                {
                    name: dressName,
                    measurement_fields: Object.keys(values)
                }
            );

            dressTypeId = customDress.id;

            await loadDressTypes();

            $("dress-type-select").value =
                String(dressTypeId);

            $("custom-dress-section").hidden = true;
            $("custom-dress-name").required = false;
        }

        const payload = {

            customer: Number(customerId),

            dress_type: Number(dressTypeId),

            profile_name: profileName,

            values: values,

            unit: $("measurement-unit").value,

            notes: $("measurement-notes").value.trim()
        };

        if (editingId !== null) {

            await apiRequest(
                `measurements/${editingId}/`,
                "PUT",
                payload
            );

            alert("Measurement updated successfully.");

        } else {

            await apiRequest(
                "measurements/",
                "POST",
                payload
            );

            alert("Measurement saved successfully.");
        }

        closeForm();

        await loadMeasurements();

    } catch (error) {

        alert(error.message);

    } finally {

        saveButton.disabled = false;
    }
}


// ================================
// LOAD MEASUREMENT RECORDS
// ================================

async function loadMeasurements() {

    const params = new URLSearchParams();

    const search =
        $("measurement-search").value.trim();

    const dressType =
        $("dress-type-filter").value;

    const customerId =
        new URLSearchParams(location.search)
            .get("customer");

    if (search) params.set("search", search);

    if (dressType) params.set("dress_type", dressType);

    if (customerId) params.set("customer", customerId);

    const query = params.toString();

    try {

        measurements = getList(
            await apiRequest(
                `measurements/${query ? "?" + query : ""}`
            )
        );

        renderMeasurements();

    } catch (error) {

        $("measurements-table-body").replaceChildren();

        $("measurement-message").textContent =
            error.message;
    }
}


// ================================
// DISPLAY MEASUREMENT TABLE
// ================================

function renderMeasurements() {

    const tbody = $("measurements-table-body");

    tbody.replaceChildren();

    $("measurement-message").textContent =
        measurements.length === 0
            ? "No measurement records found."
            : `${measurements.length} measurement record(s)`;

    measurements.forEach(item => {

        const row = document.createElement("tr");

        const fields = [

            item.customer_name,

            item.dress_type_name || "Not specified",

            item.profile_name,

            new Date(item.updated_at)
                .toLocaleDateString("en-IN")
        ];

        fields.forEach(value => {

            const td = document.createElement("td");

            td.textContent = value ?? "";

            row.appendChild(td);
        });

        const actionCell = document.createElement("td");

        const actions = document.createElement("div");

        actions.className = "measurement-actions";

        const buttons = [

            {
                label: "View",
                className: "view-btn",
                action: () => viewMeasurement(item)
            },

            {
                label: "Edit",
                className: "edit-btn",
                action: () => editMeasurement(item)
            },

            {
                label: "Delete",
                className: "delete-btn",
                action: () => deleteMeasurement(item.id)
            }
        ];

        buttons.forEach(config => {

            const button = document.createElement("button");

            button.type = "button";
            button.className = config.className;
            button.textContent = config.label;

            button.addEventListener(
                "click",
                config.action
            );

            actions.appendChild(button);
        });

        actionCell.appendChild(actions);
        row.appendChild(actionCell);
        tbody.appendChild(row);
    });
}


// ================================
// VIEW MEASUREMENT
// ================================

function viewMeasurement(item) {
   

    viewedMeasurement = item;

    const content = $("view-measurement-content");

    content.replaceChildren();

    const details = [

        `Customer: ${item.customer_name}`,

        `Phone: ${item.customer_phone || "-"}`,

        `Dress Type: ${item.dress_type_name || "-"}`,

        `Profile: ${item.profile_name}`,

        `Unit: ${item.unit === "in" ? "Inches" : "Centimetres"}`
    ];

    details.forEach(detail => {

        const p = document.createElement("p");

        p.textContent = detail;

        content.appendChild(p);
    });

    const grid = document.createElement("div");

    grid.className = "measurement-grid";

    Object.entries(item.values || {}).forEach(
        ([name, value]) => {

            const card = document.createElement("div");

            card.className = "measurement-value-card";

            const label = document.createElement("span");

            label.textContent = name;

            const number = document.createElement("strong");

            number.textContent = `${value} ${item.unit}`;

            card.append(label, number);

            grid.appendChild(card);
        }
    );

    content.appendChild(grid);

    const notes = document.createElement("p");

    notes.textContent =
        `Notes: ${item.notes || "No additional notes."}`;

    content.appendChild(notes);

    $("view-measurement-dialog").showModal();
}


// ================================
// EDIT MEASUREMENT
// ================================

function editMeasurement(item) {

    editingId = item.id;

    $("form-title").textContent = "Edit Measurement";

    $("save-measurement-btn").textContent =
        "Update Measurement";

    $("measurement-form-box").hidden = false;

    $("customer-select").value = item.customer;

    $("dress-type-select").value = item.dress_type;

    $("profile-name").value = item.profile_name;

    $("measurement-unit").value = item.unit;

    $("measurement-notes").value = item.notes || "";

    renderMeasurementFields(item.values || {});

    $("measurement-form-box").scrollIntoView({
        behavior: "smooth"
    });
}


// ================================
// DELETE MEASUREMENT
// ================================

async function deleteMeasurement(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this measurement?"
    );

    if (!confirmed) return;

    try {

        await apiRequest(
            `measurements/${id}/`,
            "DELETE"
        );

        if (editingId === id) closeForm();

        await loadMeasurements();

    } catch (error) {

        alert(error.message);
    }
}


// ================================
// FORM CONTROLS
// ================================

function clearForm() {

    editingId = null;

    $("measurement-form").reset();

    $("custom-dress-name").required = false;

    $("custom-dress-section").hidden = true;

    $("measurement-fields").replaceChildren();

    $("custom-measurement-fields").replaceChildren();

    $("measurement-fields-title").textContent =
        "Measurement Details";

    $("form-title").textContent = "Add Measurement";

    $("save-measurement-btn").textContent =
        "Save Measurement";

    const customerId =
        new URLSearchParams(location.search)
            .get("customer");

    if (customerId) {
        $("customer-select").value = customerId;
    }
}


function openForm() {

    clearForm();

    $("measurement-form-box").hidden = false;

    $("measurement-form-box").scrollIntoView({
        behavior: "smooth"
    });
}


function closeForm() {

    clearForm();

    $("measurement-form-box").hidden = true;
}


// ================================
// EVENT LISTENERS
// ================================

$("open-measurement-form")
    .addEventListener("click", openForm);

$("close-measurement-form")
    .addEventListener("click", closeForm);

$("clear-measurement-form")
    .addEventListener("click", clearForm);

$("dress-type-select")
    .addEventListener("change", () => {
        renderMeasurementFields();
    });

$("add-custom-field")
    .addEventListener("click", () => {
        addCustomField();
    });

$("measurement-form")
    .addEventListener("submit", saveMeasurement);

$("measurement-unit")
    .addEventListener("change", () => {

        const unit = $("measurement-unit").value;

        document.querySelectorAll(
            "[data-measurement-label]"
        ).forEach(label => {

            label.textContent =
                `${label.dataset.measurementLabel} (${unit})`;
        });

        document.querySelectorAll(
            ".custom-value-label"
        ).forEach(label => {

            label.textContent = `Value (${unit})`;
        });
    });

$("dress-type-filter")
    .addEventListener("change", loadMeasurements);

let searchTimer;

$("measurement-search")
    .addEventListener("input", () => {

        clearTimeout(searchTimer);

        searchTimer = setTimeout(
            loadMeasurements,
            300
        );
    });

$("close-view-dialog")
    .addEventListener("click", () => {

        $("view-measurement-dialog").close();
    });

$("edit-viewed-measurement")
    .addEventListener("click", () => {

        $("view-measurement-dialog").close();

        if (viewedMeasurement) {
            editMeasurement(viewedMeasurement);
        }
    });


// ================================
// INITIALIZE PAGE
// ================================

async function initialize() {

    try {

        await Promise.all([
            loadCustomers(),
            loadDressTypes()
        ]);

        await loadMeasurements();

    } catch (error) {

        $("measurement-message").textContent =
            error.message;
    }
}

initialize();
