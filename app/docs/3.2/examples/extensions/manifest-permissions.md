```json
{
  "permissions": {
    "database": [
      { "target": "<publicKey>__other-extension__*", "operation": "read" }
    ],
    "filesystem": [
      { "target": "/srv/exports", "operation": "readWrite" }
    ],
    "http": [
      { "target": "https://api.example.com/*", "operation": "GET" },
      { "target": "*.example.org" }
    ],
    "notifications": [
      { "target": "*" }
    ],
    "shell": []
  }
}
```
