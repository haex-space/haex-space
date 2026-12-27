```typescript
// client.database.transaction(statements: Array<{ sql: string; params?: unknown[] }>): Promise<void>
// Execute multiple statements in a transaction

const ordersTable = client.getTableName('orders')
const inventoryTable = client.getTableName('inventory')
const orderItemsTable = client.getTableName('order_items')

await client.database.transaction([
  {
    sql: `INSERT INTO ${ordersTable} (id, user_id, total) VALUES (?, ?, ?)`,
    params: [orderId, userId, total]
  },
  {
    sql: `UPDATE ${inventoryTable} SET quantity = quantity - ? WHERE product_id = ?`,
    params: [qty, productId]
  },
  {
    sql: `INSERT INTO ${orderItemsTable} (order_id, product_id, quantity) VALUES (?, ?, ?)`,
    params: [orderId, productId, qty]
  }
])
```
