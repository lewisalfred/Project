# Project Operation Guide

## 1. Running the Backend (`visitorMonitoringAPI`) with Nodemon

### Prerequisites
- Ensure you have [Node.js](https://nodejs.org/) installed.
- Install dependencies by running the following command in the `visitorMonitoringAPI` folder:

```bash
npm install
```

### Running with Nodemon
- If `nodemon` is not installed globally, install it:

```bash
npm install -g nodemon
```

- Start the backend server with nodemon:

```bash
nodemon index.js
```

This will automatically restart the server whenever you make changes to the code.

---

## 2. Running the Frontend (`visitormonitoring`)

### Prerequisites
- Ensure you have [Node.js](https://nodejs.org/) installed.
- Install dependencies by running the following command in the `visitormonitoring` folder:

```bash
npm install
```

### Running the Development Server
- Start the Next.js development server:

```bash
npm run dev
```

- The app will usually be available at [http://localhost:3000](http://localhost:3000).

---

## 3. Creating a User in the Backend (`visitorMonitoringAPI/createUser.js`)

The `createUser.js` script allows you to add a new user to the backend database with a securely hashed password.

### Usage

1. Open a terminal and navigate to the `visitorMonitoringAPI` folder.
2. Run the following command, replacing `<username>` and `<password>` with your desired credentials:

```bash
node createUser.js <username> <password>
```

- This will create a new user in the database.
- If the username already exists, you will see an error message.

## 4. Routes

(localhost:3000) - Default it will direct to registration

(localhost:3000/scanner) - scanner page

(localhost:3000/admin/login) - admin login

(localhost:3000/admin/dashboard) - 