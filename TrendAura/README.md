# TrendAura – Online Fashion Shopping Management System

TrendAura is a web-based online fashion shopping management system developed to make online shopping simple, convenient, and user-friendly.

The system allows customers to browse fashion products, manage their shopping carts, place orders, and manage their accounts. It also provides an admin panel to manage products, categories, brands, customers, and orders.

This project was developed as an individual mini project for the **Database Systems – ICT 2308** module at the Rajarata University of Sri Lanka.

---

## Project Objectives

- Develop a user-friendly online fashion shopping platform.
- Manage products and product categories efficiently.
- Allow customers to register, log in, and manage their profiles.
- Provide shopping cart and order management features.
- Manage product stock and order information using a relational database.
- Implement database operations such as Create, Read, Update, and Delete.
- Maintain data consistency and provide basic security.

---

## Technologies Used

### Frontend
- React.js
- Vite
- Tailwind CSS
- JavaScript
- Axios
- React Router
- Framer Motion

### Backend
- Node.js
- Express.js
- Sequelize
- MySQL2

### Database
- MySQL

### Other Tools
- Visual Studio Code
- Git and GitHub
- MySQL Workbench
- Postman

---

## Main Features

### Customer Features
- Customer registration and login
- Browse fashion products
- View product details
- Search products
- Browse products by category
- Select product sizes and colors
- Add products to the shopping cart
- Manage wishlist
- Place orders
- View order history
- Cancel eligible orders
- Submit product reviews
- Manage customer profiles

### Admin Features
- Admin login
- Admin dashboard
- Manage products
- Add, update, view, and delete products
- Manage product categories
- Manage brands
- Manage customer information
- Manage orders
- Manage product stock
- Manage product reviews
- Manage coupons and other store information

---

## Database Design

TrendAura uses **MySQL** as its relational database management system.

The database name is:

`trendaura_db`

The database contains 20 tables for managing the main activities of the shopping system.

### Main Database Tables

| Table Name | Description |
|---|---|
| users | Stores customer account information |
| admin_credentials | Stores admin password credentials |
| products | Stores product details |
| categories | Stores product categories |
| brands | Stores brand information |
| product_images | Stores product images |
| product_options | Stores product sizes and colors |
| cart | Stores customer shopping carts |
| cart_items | Stores products added to carts |
| wishlist | Stores customer wishlist items |
| orders | Stores customer order information |
| order_items | Stores products included in orders |
| payments | Stores payment information |
| addresses | Stores customer addresses |
| reviews | Stores customer product reviews |
| coupons | Stores discount coupon information |
| returns | Stores product return information |
| return_requests | Stores customer return requests |
| settings | Stores store settings |
| password_reset_otps | Stores password reset OTP information |

### Database Operations

The application uses SQL queries to insert, retrieve, update, and delete records.

Examples:

- Creating new products
- Retrieving product information
- Updating product details
- Deleting products
- Creating customer orders
- Updating product stock
- Managing customer information

---

## System Architecture

The project follows a client-server architecture.

```text
          CUSTOMER / ADMIN
                  |
                  v
          REACT FRONTEND
                  |
                  v
          AXIOS API REQUESTS
                  |
                  v
          NODE.JS + EXPRESS
                  |
                  v
             CONTROLLERS
                  |
                  v
          MYSQL DATABASE
                  |
                  v
           API RESPONSE
                  |
                  v
          REACT FRONTEND
```

---

## Project Folder Structure

```text
TrendAura/
│
├── client/
│   ├── public/
│   │   └── images/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   └── ...
│   └── package.json
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── validators/
│   ├── uploads/
│   ├── server.js
│   └── package.json
│
└── database/
    ├── trendaura_db.sql
    ├── ER_Diagram.png
    └── README.md
```

---

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/chanulipathiraja/TrendAura.git
```

### 2. Open the Project

```bash
cd TrendAura/TrendAura
```

### 3. Setup the Database

1. Start MySQL Server.
2. Open MySQL Workbench.
3. Create a database named `trendaura_db`.
4. Import the database SQL file into MySQL.

```sql
CREATE DATABASE trendaura_db;
```

### 4. Setup the Backend

Open a terminal:

```bash
cd server
npm install
```

Create a `.env` file inside the server folder.

Add your own local database configuration:

```env
PORT=5000

DB_HOST=localhost
DB_PORT=3306
DB_NAME=trendaura_db
DB_USER=root
DB_PASSWORD=your_mysql_password

JWT_SECRET=your_secret_key
```

Start the backend:

```bash
npm run dev
```

The backend server runs at:

`http://localhost:5000`

### 5. Setup the Frontend

Open another terminal:

```bash
cd client
npm install
```

Start the frontend:

```bash
npm run dev
```

The frontend runs at:

`http://localhost:5173`

---

## Security and Validation

The system includes basic security and validation features:

- Password hashing using bcrypt.
- JWT-based authentication.
- Admin access verification using middleware.
- Input validation for registration and product management.
- Parameterized SQL queries in database operations.
- Protected API routes for selected customer and admin operations.

---

## Database Systems Concepts

This project demonstrates several database concepts:

- Relational database management using MySQL
- Database tables and primary keys
- Relationships between related data
- SQL INSERT, SELECT, UPDATE, and DELETE operations
- SQL JOIN queries
- Database normalization concepts
- Data validation and data consistency

---

## Academic Information

**Module:** Database Systems – ICT 2308  
**Degree:** Bachelor of Information Communication Technology (Honours)  
**University:** Rajarata University of Sri Lanka  
**Faculty:** Faculty of Technology  
**Project Type:** Individual Mini Project

---

## GitHub Repository

[TrendAura – GitHub Repository](https://github.com/chanulipathiraja/TrendAura)

---

## Conclusion

TrendAura provides an online fashion shopping platform with customer shopping features and administrator management functions.

This project demonstrates the practical use of frontend development, backend development, MySQL database management, and CRUD operations in a real-world application.

