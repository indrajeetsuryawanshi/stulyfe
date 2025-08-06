1. Clone the Repository

2.  Configure MySQL Database
    Create a new database manually, e.g. school_login.
    Update config/db.js with your MySQL credentials:

3. Start the server 
   npm start

4. Whenever server is start i alreday write logic to initialized db  
   means creating tables and add some data
   you can directly test from postman not need to add any data in tables you just need to create database 

5. API curl url
curl --location 'http://localhost:3000/api/auth/student-login' \
--header 'Content-Type: application/json' \
--data-raw '{"email":"charlie@example.com","password":"123456"}'

alreday saved students with same school

| Name    | Email                                             | Password |
| ------- | ------------------------------------------------- | -------- |
| Alice   | [alice@example.com](mailto:alice@example.com)     | 123456   |
| Bob     | [bob@example.com](mailto:bob@example.com)         | 123456   |
| Charlie | [charlie@example.com](mailto:charlie@example.com) | 123456   |



