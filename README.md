# Expense Tracker – React Assignment 8

A responsive React Single Page Application (SPA) to record, manage, search, filter, and analyze income and expenses.

## Features
- Add income and expense transactions
- Delete transactions
- Monthly income, expense, and balance summary
- Search transactions by title, category, or type
- Filter transactions by category
- Pie chart for expenses by category
- Bar chart comparing income and expenses
- Line chart showing daily expense trends
- Export transactions as a CSV file
- Persist transaction data using browser localStorage
- Responsive design for desktop and mobile

## Technologies Used
- React and JavaScript
- CSS
- Chart.js and react-chartjs-2
- Vite

## Requirements
Install Node.js (LTS), which includes npm.

## How to Run
1. Extract the ZIP file.
2. Open the extracted `expense-tracker` folder in VS Code.
3. Open a terminal in that folder.
4. Install dependencies:

   ```bash
   npm install
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open the local URL shown in the terminal (usually `http://localhost:5173`).

## Project Structure
```text
expense-tracker/
├── index.html
├── package.json
├── README.md
└── src/
    ├── App.jsx
    ├── App.css
    └── main.jsx
```

## Data Storage
Transactions are saved in the browser's `localStorage`. They remain available after refreshing the page in the same browser unless the browser's site data is cleared.

## Assignment Details
**Assignment 8: Expense Tracker**

This project demonstrates React forms, controlled components, state management, data persistence, filtering, CSV export, and data visualization using charts.
