# TO_DO SPACE Project Report

## 1. Project Overview
TO_DO SPACE is a web-based task management application built with Node.js, Express, EJS, and MongoDB.  
The system allows users to register, log in securely, manage personal todo tasks, and reset passwords using OTP verification.

## 2. Objective
- Build a simple and practical productivity website.
- Provide secure authentication for users.
- Let users create and organize personal todo lists.
- Add password recovery using OTP email verification.

## 3. Technology Stack
- Frontend: EJS, HTML, CSS, JavaScript
- Backend: Node.js, Express.js
- Database: MongoDB (Mongoose ODM)
- Authentication/Security: bcrypt (password hashing), cookie-based session map
- Email Service: Nodemailer (Gmail SMTP)

## 4. Key Modules
1. User Registration
   - New users can create accounts with username, email, and password.
   - Duplicate email and duplicate username checks are implemented.
   - Passwords are hashed before storage.

2. User Login
   - Users log in using email and password.
   - Passwords are verified with bcrypt.
   - Session cookie (`sessionId`) is generated after successful login.

3. Todo Management
   - Add task title, optional note, priority, and due date.
   - Mark tasks as completed or active.
   - Delete tasks.
   - Filter tasks by all, active, and completed.
   - Dashboard stats: total, active, completed, due today.

4. Forgot Password (OTP)
   - User submits registered email.
   - OTP is generated and sent via email.
   - OTP is validated with expiry time.
   - User can reset password after OTP verification.

## 5. Database Design

### User Collection
- `username` (String, required)
- `email` (String, required, unique)
- `password` (String, hashed)
- `otp` (String, nullable)
- `otpExpiry` (Date, nullable)

### Todo Collection
- `user` (ObjectId, reference to User)
- `title` (String, required)
- `note` (String, optional)
- `priority` (Enum: low, medium, high)
- `dueDate` (Date, optional)
- `completed` (Boolean)
- `createdAt`, `updatedAt` (timestamps)

## 6. Website Screens and Prototypes

### 6.1 Prototype
![Prototype](docs/images/prototype.png)

### 6.2 Login Page
![Login Page](docs/images/login-page.png)

### 6.3 Registration Page
![Registration Page](docs/images/registration-page.png)

### 6.4 Todo List Inside Website (Home Dashboard)
![Todo List Dashboard](docs/images/todo-list-page.png)

## 7. Main Routes Summary
- `GET /` - Redirects to login or home based on session
- `GET /registration` - Registration page
- `POST /user_registration` - Create user account
- `GET /login` - Login page
- `POST /user_login` - Authenticate user
- `GET /home` - Todo dashboard (protected)
- `POST /todos` - Create new todo
- `POST /todos/:id/toggle` - Toggle complete/incomplete
- `POST /todos/:id/delete` - Delete todo
- `POST /logout` - Logout
- `GET /login/forgot` - Forgot password page
- `POST /login/forgot/otp` - Send OTP
- `POST /login/forgot/otp/verify` - Verify OTP
- `POST /login/forgot/otp/password` - Reset password

## 8. Security and Validation
- Password hashing using bcrypt.
- Session handling through `HttpOnly` cookie.
- Access control middleware (`requireLogin`) for protected routes.
- OTP expiry for secure password reset.
- User uniqueness checks for email and username.

## 9. Conclusion
TO_DO SPACE successfully provides a full user workflow: registration, login, task management, and secure password recovery.  
The project demonstrates practical full-stack development using Express + MongoDB with a user-friendly interface and core productivity features.

---

## 10. Screenshot Placement Note
This report expects image files in:
- `docs/images/prototype.png`
- `docs/images/login-page.png`
- `docs/images/registration-page.png`
- `docs/images/todo-list-page.png`

If these files are added, the images will render automatically in this report.
