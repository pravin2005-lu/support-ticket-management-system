# API Documentation

Base URL: `http://localhost:5000/api`

## Authentication
Register:
```http
POST /auth/register
Content-Type: application/json
{"name":"Pravin Kumar","email":"pravin@example.com","password":"Password@123"}
```

Login:
```http
POST /auth/login
Content-Type: application/json
{"email":"pravin@example.com","password":"Password@123"}
```
Response returns `token` and `user`. For protected requests use `Authorization: Bearer <token>`.

## Tickets
Create:
```http
POST /tickets
{"title":"Unable to log in","description":"The login page returns an error when I submit my details.","category":"Technical","priority":"High"}
```
List own tickets:
```http
GET /tickets/my?status=Open&search=login&page=1&limit=10
```
Get detail:
```http
GET /tickets/1
```
Update own Open ticket:
```http
PUT /tickets/1
{"title":"Updated title","description":"Updated description with enough detail.","category":"Technical","priority":"Medium"}
```
Delete own Open ticket:
```http
DELETE /tickets/1
```

## Comments
```http
POST /comments/1
{"message":"I have tried again and the issue still occurs."}
```

## Admin
All tickets:
```http
GET /admin/tickets?status=Open&priority=High&search=login
```
Update status and priority:
```http
PATCH /admin/tickets/1
{"status":"In Progress","priority":"High"}
```
Valid statuses: `Open`, `In Progress`, `Resolved`, `Closed`.
Valid priorities: `Low`, `Medium`, `High`, `Urgent`.

Dashboard statistics:
```http
GET /admin/stats
```

## Common responses
- `400`: Validation error or invalid status/priority
- `401`: Missing, invalid or expired JWT
- `403`: Role or ticket ownership restriction
- `404`: Resource or route not found
- `409`: Duplicate registration email
- `500`: Unexpected server error
