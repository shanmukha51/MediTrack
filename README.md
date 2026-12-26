# MediTrack – Medicine Inventory & Expiry Management System

MediTrack is a web-based medicine inventory management system designed to manage medicines, suppliers, purchases, sales, stock levels, and medicine expiry dates.

The system helps maintain inventory records, monitor available stock, identify expired medicines, and generate inventory reports through a simple dashboard.

## Features

### 1. Dashboard
- View total medicines.
- Monitor available stock.
- View total suppliers.
- Track recent purchases and sales.

### 2. Medicine Management
- Add new medicines.
- View medicine details.
- Update medicine information.
- Delete medicine records.

### 3. Supplier Management
- Add suppliers.
- View supplier details.
- Update supplier information.
- Delete supplier records.

### 4. Purchase Management
- Record medicine purchases.
- Maintain purchase details.
- Automatically update medicine batch stock.

### 5. Sales Management
- Record medicine sales.
- Automatically reduce available stock.
- Maintain sales records.
- Use earliest-expiry batches first.

### 6. Expiry Management
- View expired medicine batches.
- Identify medicines expiring within 30 days.
- Monitor safe medicine batches.

### 7. Reports
- View purchase reports.
- View sales reports.
- Monitor inventory information.

### 8. Admin Authentication
- Admin login and registration.
- Password hashing.
- JWT-based authentication.
- Protected backend API routes.

## Technologies Used

**Frontend**
- React.js
- Vite
- HTML
- CSS
- JavaScript
- Axios

**Backend**
- Node.js
- Express.js
- JavaScript
- JWT
- bcryptjs

**Database**
- MySQL

**Development Tools**
- Visual Studio Code
- MySQL Workbench
- Postman
- Git
- GitHub

## Project Structure

```text
MediTrack/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── routes/
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   └── services/
│   ├── package.json
│   └── index.html
│
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/shanmukha51/MediTrack.git
```

### 2. Navigate to the Project

```bash
cd MediTrack
```

### 3. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=meditrack
JWT_SECRET=your_private_jwt_secret
```

### 4. Database Setup

1. Open MySQL Workbench.
2. Create a database named `meditrack`.
3. Execute the SQL scripts for the project tables, if provided.
4. Configure the database credentials in the backend `.env` file.

### 5. Start the Backend

```bash
npm run dev
```

Backend runs at:

`http://localhost:5000`

### 6. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at the local URL displayed by Vite, usually:

`http://localhost:5173`

## Database Tables

The project uses the following MySQL tables:

- admins
- suppliers
- medicines
- batches
- purchases
- purchase_items
- sales
- sale_items

## Future Enhancements

- Low-stock notifications.
- Medicine barcode scanning.
- PDF report generation.
- Role-based access control.
- Improved inventory analytics.

## Author

**Shanmukha**

GitHub: https://github.com/shanmukha51

## License

This project is developed for academic and educational purposes.
