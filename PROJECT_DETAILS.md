# Neon Crypto Wallet - Complete Project Details

This document explains every part of the Crypto Wallet project in simple, beginner-friendly terms. It also includes potential interview questions and answers to help you prepare for job interviews where you showcase this project.

---

## 1. Project Overview
The "Neon Crypto Wallet" is a full-stack web application. It simulates a digital wallet where users can:
- **Register** securely (passwords are encrypted).
- **Log in** to view their dashboard.
- **Send Money** to other registered users.
- **View Transaction History** of money sent and received.

### The Architecture
This project follows a **Monolithic Architecture** with a **Client-Server model**:
1. **Frontend (Client):** The user interface built with HTML, CSS, and JavaScript. It runs in the user's web browser.
2. **Backend (Server):** The engine built with Java and Spring Boot. It processes business logic, handles security, and talks to the database.
3. **Database:** MySQL database that stores all persistent data (users, balances, and transactions).

---

## 2. Tech Stack Explained
* **Java 17:** The programming language used for the backend.
* **Spring Boot 3.x:** A Java framework that makes building web applications incredibly fast by doing a lot of the background configuration for you.
* **Spring Data JPA:** A tool that allows Java to communicate with the MySQL database using Java Objects (Entities) instead of writing complex SQL queries manually.
* **Spring Security (BCrypt):** Used specifically to securely hash passwords so that if the database is ever hacked, the passwords cannot be read.
* **MySQL:** A relational database management system to store data in tables.
* **HTML/CSS/Vanilla JS:** The frontend technologies used to build the user interface without relying on heavy frameworks like React.

---

## 3. Project Structure & Layers
Spring Boot applications are typically divided into layers. Each layer has a specific job:

1. **Model (`com.example.wallet.model`)**
   - Contains the `User` and `Transaction` classes.
   - These are marked with `@Entity`, which tells Spring Data JPA: *"Please create a table in MySQL for this class."*

2. **Repository (`com.example.wallet.repository`)**
   - Interfaces (`UserRepository`, `TransactionRepository`) that extend `JpaRepository`.
   - They provide built-in methods to interact with the database (like `save()`, `findAll()`, `findByUsername()`) without you writing SQL.

3. **Service (`com.example.wallet.service`)**
   - The **Business Logic Layer** (`WalletService`).
   - This is where the actual "thinking" happens. For example, when sending money, the Service checks if the user exists, checks if they have enough balance, deducts the amount, and creates a transaction record.

4. **Controller (`com.example.wallet.controller`)**
   - The **API Layer** (`WalletController`).
   - It acts as a receptionist. It receives HTTP requests (from the frontend or Postman), passes the data to the Service layer to do the work, and then returns the HTTP response back to the client.

5. **Config (`com.example.wallet.config`)**
   - Configuration files. `SecurityConfig` sets up the BCrypt password encoder and tells Spring Boot to allow access to your web pages without blocking them.

6. **Static Resources (`src/main/resources/static`)**
   - Contains `index.html`, `style.css`, and `app.js`. Spring Boot automatically serves files placed in this folder to the user's browser.

---

## 4. Key Concepts Used

### Dependency Injection (`@Autowired`)
Instead of writing `WalletService service = new WalletService()`, you use `@Autowired`. Spring Boot creates the `WalletService` object once when the app starts and "injects" it wherever you need it. This saves memory and makes testing easier.

### Transactions (`@Transactional`)
In `WalletService.send()`, we use the `@Transactional` annotation.
**Why?** Sending money involves multiple database updates:
1. Deduct balance from sender.
2. Add balance to receiver.
3. Save a transaction log.
If the server crashes *after* step 1 but *before* step 2, the money is lost forever! `@Transactional` ensures that if any part of the process fails, **everything** is rolled back (undone) as if it never happened. It's an all-or-nothing operation.

### Password Hashing (BCrypt)
We never save plain text passwords (like `"arun123"`) in the database. Instead, we use `BCryptPasswordEncoder`. It turns `"arun123"` into a random, irreversible string of characters (a hash). When the user logs in, BCrypt takes their input, hashes it, and checks if it matches the hash in the database.

---

## 5. Interview Questions & Answers

Here are common interview questions you might face when explaining this project:

### Q1: Can you walk me through what happens when a user sends money in your app?
**Answer:** "When the user clicks 'Send', the frontend JavaScript makes an HTTP POST request using the `fetch` API to the `/wallet/send` endpoint. The `WalletController` receives this and calls the `WalletService`. The Service first retrieves both the sender and receiver from the MySQL database using JPA. It validates that the amount is greater than zero and that the sender has sufficient balance. If validations pass, it updates both balances, saves the new balances, and creates a `Transaction` record. The entire method is annotated with `@Transactional` to ensure data integrity. Finally, it returns a success message to the frontend, which updates the UI."

### Q2: Why did you use `@Transactional` on the `send` method?
**Answer:** "Sending money is a classic example of a database transaction that requires ACID properties (Atomicity, Consistency, Isolation, Durability). If I deduct money from the sender but the application crashes before I add it to the receiver, the money disappears. `@Transactional` ensures Atomicity—meaning all database operations in that method succeed together, or if an exception is thrown, they all fail and roll back together."

### Q3: How did you secure user passwords?
**Answer:** "I used `BCryptPasswordEncoder` from Spring Security. During registration, the raw password is encrypted using a one-way hashing algorithm before being saved to MySQL. During login, I don't decrypt the password—instead, I use the `passwordEncoder.matches()` method to hash the incoming login attempt and compare it to the stored hash."

### Q4: Why did you choose Spring Data JPA instead of writing SQL queries?
**Answer:** "Spring Data JPA speeds up development and makes the code cleaner. It automatically maps my Java classes (`User`, `Transaction`) to MySQL tables. I don't have to write basic boilerplate queries like `INSERT INTO` or `SELECT * FROM`. For custom queries, like finding a transaction history, I can just name a method `findBySenderOrReceiverOrderByTimestampDesc` and Spring Boot automatically generates the correct SQL query behind the scenes."

### Q5: How does your frontend communicate with your Spring Boot backend?
**Answer:** "The frontend is a Single Page Application (SPA) built with Vanilla JavaScript. It uses the modern `fetch()` API to send asynchronous HTTP requests to the backend REST endpoints. Because my backend expects form parameters (using `@RequestParam`), I use the `URLSearchParams` object in JavaScript to format the data correctly before sending it."

### Q6: What would happen if two people try to send money from the same account at the exact same millisecond? (Advanced/Bonus Question)
**Answer:** "Currently, there could be a race condition where both requests read the balance at the same time, see there are sufficient funds, and both proceed, potentially dropping the balance below zero. To fix this in a fully production-ready environment, I would implement **Optimistic Locking** (using a `@Version` column in JPA) or **Pessimistic Locking** (locking the database row during the transaction) to ensure one transaction completes before the other can read the balance."

---

*Keep this file handy! Reading through this will give you the confidence to explain your project in depth to any recruiter or technical interviewer.*
