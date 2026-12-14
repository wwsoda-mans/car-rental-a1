# Car Rental Calculator

## Project Information

- Course: Web Technologies 2 (Back End)
- Assignment: 1 - Server-Side Programming Fundamentals
- Variant: 11
- Domain: Car Rental
- Student: Kaiyr Abilmansur
- Student ID: SE-2524

## Description

This project is a simple car rental calculator built with Node.js.

The application calculates the rental price based on:
- Daily rental rate
- Start and end dates
- Insurance type
- Driver age

It also saves calculation history in a JSON file.

## Technologies

- Node.js
- JavaScript
- HTML
- CSS
- JSON
- Node.js HTTP module
- Node.js built-in test runner

## Installation

1. Clone the repository.
2. Open the project folder.
3. Run:

npm install

## Running the Project

Start the server:

npm start

Open in browser:

http://localhost:3000

Development mode:

npm run dev

## Running Tests

Run:

npm test

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | / | Main calculator page |
| GET | /style.css | CSS styles |
| POST | /calculate | Calculate rental price |
| GET | /api/calculate | Calculate rental using API |
| GET | /api/history | Get calculation history |
| DELETE | /api/history | Clear calculation history |
| GET | /about | Project information |

## Project Structure

- server.js - Main HTTP server
- lib/calculator.js - Rental calculations
- lib/validate.js - Input validation
- lib/storage.js - History storage
- lib/http-utils.js - HTTP helper functions
- public/index.html - HTML page
- public/style.css - Page styles
- tests/calculator.test.js - Calculator tests
- data/history.json - Calculation history

## Important Decisions

The project uses the built-in Node.js HTTP module without Express.

The calculator is separated from the server to make it easier to test.

Input validation is performed on the server.

Calculation history is stored in a JSON file using asynchronous file operations.

## Screenshots

![Main Page](image.png)
![Result](image-1.png)
![400](image-2.png)
![API](image-3.png)