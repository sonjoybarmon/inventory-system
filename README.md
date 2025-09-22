# Inventory Management System

This is a modern, feature-rich inventory management application built with React, TypeScript, and Vite. It uses Redux Toolkit for robust state management and Tailwind CSS for a clean, responsive user interface.

## Key Features

- **Dashboard**: Get a quick overview of your inventory with key statistics like total products, low-stock items, and out-of-stock items.
- **Inventory Management**: Easily add, edit, and delete products. Track stock levels and manage product details.
- **Order Management**: Create and manage orders, with automatic stock adjustments.
- **Stock Movements**: View a complete history of all stock adjustments and movements.
- **Alerts System**: Automatically receive alerts for products that are low on stock or out of stock.
- **Notifications**: Get real-time feedback on your actions with a built-in notification system.
- **Settings**: Configure the application to your needs.

## Technology Stack

- **Framework**: React
- **Language**: TypeScript
- **Build Tool**: Vite
- **State Management**: Redux Toolkit
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Database**: Supabase (via `@supabase/supabase-js`)

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- Bun (or npm/yarn)

### Installation

1.  Clone the repository:
    ```bash
    git clone <repository-url>
    ```
2.  Navigate to the project directory:
    ```bash
    cd vite-react-typescript-starter
    ```
3.  Install the dependencies:
    ```bash
    bun install
    ```

### Running the Development Server

To start the development server, run the following command:

```bash
bun run dev
```

The application will be available at `http://localhost:5173`.

## Available Scripts

- `bun run dev`: Starts the development server.
- `bun run build`: Builds the application for production.
- `bun run lint`: Lints the codebase using ESLint.
- `bun run preview`: Previews the production build locally.

## Project Structure

The project is organized into the following directories:

- `src/components`: Contains all the React components, organized by feature (Dashboard, Inventory, Orders, etc.).
- `src/hooks`: Contains custom hooks, including hooks for interacting with the Redux store.
- `src/store`: Contains the Redux store configuration, including slices for each feature and custom middleware.
- `src/types`: Contains all the TypeScript types and interfaces used in the application.

## State Management with Redux

This project uses Redux Toolkit for centralized state management. The Redux setup includes:

- **Feature Slices**: The state is divided into slices for each feature (inventory, orders, alerts, UI), making it easy to manage and scale.
- **Custom Middleware**: Custom middleware is used to automatically generate alerts when the inventory changes.
- **Typed Hooks**: The project uses custom typed hooks for interacting with the Redux store in a type-safe way.
- **Notification System**: The UI slice includes a notification system for displaying real-time feedback to the user.

For more details on the Redux setup, please see the `REDUX_SETUP.md` file.
