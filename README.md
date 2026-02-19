# Expensify – AI-Enhanced Expense Tracker

**Expensify** is a **full-stack web application** designed to manage personal budgets and expenses with **real-time insights**, category-wise analytics, and AI-powered suggestions. This beginner-friendly project is practical, interactive, and demonstrates scalable architecture and professional web development practices.

---

## **Tech Stack**

- **Frontend:** 𝐑𝐞𝐚𝐜𝐭.𝐣𝐬, Vite  
- **Backend:** 𝐍𝐨𝐝𝐞.𝐣𝐬, 𝐄𝐱𝐩𝐫𝐞𝐬𝐬.𝐣𝐬  
- **Database:** 𝐒𝐮𝐩𝐚𝐛𝐚𝐬𝐞 (for authentication, storage, and relational management)  
- **AI Integration:** Multiple AI agents for smart insights and personalized suggestions  
- **Styling & Charts:** Tailwind CSS, Chart.js  

---

## **Pages & Flow**

1. **Login / Signup**  
   - User authentication via Supabase.  
   - On successful login, user is redirected to the Dashboard.

2. **Dashboard**  
   - Displays global monthly budget, total expenses, remaining balance, and transaction count.  
   - **Smart Insights:** AI-driven suggestions scroll horizontally, providing actionable insights.  
   - Charts: Category-wise pie charts, monthly analytics, and bar charts.  
   - Budget Overview: Planned budgets, live progress bars, and status badges.  

3. **Expenses**  
   - Add, edit, or delete expenses.  
   - Search and filter by title, category, or date range.  
   - Monthly totals update dynamically across the dashboard.  

4. **Budgets**  
   - Set global or category-specific budgets.  
   - Monthly and category-wise progress bars update in real-time.  
   - Planned budgets are displayed in an organized table.  

---

## **Key Features**

- **Dynamic budgets and expense tracking**  
- **Category-wise visual analytics** (pie charts and bar charts)  
- **Real-time progress bars and AI-powered smart insights**  
- **Responsive and collapsible UI components**  
- **Seamless search and filtering across expenses and budgets**  

---

# **Setup & Installation**

1. **Clone the repository:**

git clone https://github.com/yourusername/expensify.git
cd expensify

2. **Create .env file**
Copy .env.demo to .env:
cp .env.demo .env
Replace all placeholders with your Supabase credentials and other environment variables.

## Install dependencies
 **Frontend**
cd frontend
npm install

**Backend**
cd ../server
npm install

### Run the project
**Backend**
cd server
npm run dev

**Frontend**
cd ../frontend
npm run dev

### Access the app
Open your browser at http://localhost:5173 (default Vite port).

## Database Setup
Ensure your Supabase project has the schema as defined in SUPABASE_SETUP.sql.
Create users via app signup or add dummy users for testing.
The app supports categorical budgets, transactions, and notifications.

## Usage Notes
**Smart Insights**: Scrollable horizontally, collapsible, shows AI-driven suggestions.
**Dashboard Metrics**: Total spending, monthly budget, remaining balance, and transactions update in real-time.
**Responsive Design**: Optimized for desktop and mobile views.

## Contributing / Enhancements
This project is beginner-friendly but scalable. Possible enhancements include:
Adding AI-driven predictive budgeting
Integration with real-time notifications
Exporting budgets and expenses as CSV or PDF reports

## License
This project is open-source and available for learning and personal use.
