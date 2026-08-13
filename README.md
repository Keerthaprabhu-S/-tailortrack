# TailorTrack 🧵

A smart tailoring shop management system designed to simplify the management of customers, orders, tailors, payments, and expenses.

## 📌 Overview

**TailorTrack** is a web-based management system developed for tailoring businesses to replace manual record-keeping with a centralized digital system.

It helps shop owners manage customer information, track tailoring orders, assign and manage tailors, record payments, and monitor business expenses from a single platform.

## ✨ Features

### 🔐 Authentication

* User login and authentication
* Protected application access
  
![Login Page](screenshots/login.png)

### 👥 Customer Management

* Add new customers
* View customer details
* Update customer information
* Delete customer records
* Search and manage customer data

![Customer Management](screenshots/customers.png)

### 📦 Order Management

* Create and manage tailoring orders
* Track order details
* Track order status
* Track order and delivery dates
* Monitor pending and completed orders

![Order Management](screenshots/orders.png)

### 🧵 Tailor Management

* Add and manage tailors
* View tailor information
* Update tailor details
* Track tailor availability/status
* Assign tailors to orders

![Tailor Management](screenshots/tailors.png)

### 💰 Payment Management

* Record customer payments
* Track total order amount
* Track amount paid
* Calculate pending balance
* Maintain payment records

![Payment Management](screenshots/payments.png)

### 💸 Expense Management

* Record shop expenses
* Track expense categories
* Store expense amounts and dates
* Monitor business spending

![Payment Management](screenshots/payments.png)

### 📊 Dashboard

* Overview of shop activities
* Order statistics
* Customer information
* Payment summary
* Expense overview
* Quick access to major modules

![Dashboard Overview](screenshots/dashboard1.png)

![Dashboard Statistics](screenshots/dashboard2.png)

## 🛠️ Tech Stack

### Frontend

* HTML5
* CSS3
* JavaScript
* Fetch API

### Backend

* Python
* Django
* Django REST Framework

### Database

* PostgreSQL

### Tools

* Git
* GitHub
* VS Code

## 🏗️ Project Structure

```text
TailorTrack/
│
├── backend/
│   │
│   ├── config/
│   │   ├── settings.py
│   │   ├── urls.py
│   │   ├── asgi.py
│   │   └── wsgi.py
│   │
│   ├── customers/
│   ├── tailors/
│   ├── orders/
│   ├── payments/
│   ├── expenses/
│   ├── dashboard/
│   ├── authentication/
│   │
│   ├── manage.py
│   └── requirements.txt
│
├── frontend/
│   │
│   ├── css/
│   ├── js/
│   ├── pages/
│   ├── index.html
│   └── login.html
│
└── README.md
```

## 🔄 Application Architecture

```text
┌─────────────────────────────┐
│          Frontend           │
│      HTML / CSS / JS        │
└──────────────┬──────────────┘
               │
               │ REST API
               ▼
┌─────────────────────────────┐
│           Django            │
│     Django REST Framework   │
└──────────────┬──────────────┘
               │
               │ Django ORM
               ▼
┌─────────────────────────────┐
│         PostgreSQL          │
└─────────────────────────────┘
```

## 🔗 REST API

The backend provides REST APIs for the major business modules.

| Module         | Endpoint          |
| -------------- | ----------------- |
| Customers      | `/api/customers/` |
| Tailors        | `/api/tailors/`   |
| Orders         | `/api/orders/`    |
| Payments       | `/api/payments/`  |
| Expenses       | `/api/expenses/`  |
| Authentication | `/api/auth/`      |

The APIs support CRUD operations where required and use JSON for communication between the frontend and backend.

## 🗄️ Database

TailorTrack uses **PostgreSQL** as its relational database.

The main entities include:

```text
Customer
   │
   └── Order
         │
         ├── Tailor
         │
         └── Payment

Shop
 │
 └── Expenses
```

Django ORM is used to interact with the PostgreSQL database.

## 🚀 Installation

### 1. Clone the repository

```bash
git clone https://github.com/Keerthaprabhu-S/-tailortrack.git
cd tailortrack
```

### 2. Navigate to the backend

```bash
cd backend
```

### 3. Create a virtual environment

```bash
python -m venv venv
```

Activate the virtual environment.

**Windows:**

```bash
.\venv\Scripts\activate
```

**Linux/macOS:**

```bash
source venv/bin/activate
```

### 4. Install dependencies

```bash
pip install -r requirements.txt
```

### 5. Configure environment variables

Create a `.env` file in the backend directory:

```env
SECRET_KEY=your_secret_key
DEBUG=True

DB_NAME=your_database_name
DB_USER=your_database_user
DB_PASSWORD=your_database_password
DB_HOST=localhost
DB_PORT=5432
```

### 6. Run migrations

```bash
python manage.py migrate
```

### 7. Create a superuser

```bash
python manage.py createsuperuser
```

### 8. Start the development server

```bash
python manage.py runserver
```

The backend will be available at:

```text
http://127.0.0.1:8000/
```

## 🔧 Key Technical Concepts

This project demonstrates practical knowledge of:

* Python
* Object-Oriented Programming
* Django
* Django ORM
* Django REST Framework
* REST API development
* CRUD operations
* PostgreSQL
* Relational database design
* Database relationships
* HTTP methods
* JSON
* JavaScript Fetch API
* Authentication
* Git and GitHub

## 📈 Future Enhancements

* Customer notification system
* Customer measurement tracking
* Order delivery reminders
* Festival-season workload analysis
* Advanced dashboard analytics
* Profit and loss analysis
* Improved tailor workload management

## 🌐 Project Links

**GitHub Repository:**
https://github.com/Keerthaprabhu-S/-tailortrack

**Live Demo:**
https://tailortrack-dusky.vercel.app/

## 👨‍💻 Author

**Keertha Prabhu S**

Electronics and Communication Engineering Student 

---
