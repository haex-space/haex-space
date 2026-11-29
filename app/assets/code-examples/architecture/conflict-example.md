```
Device A: UPDATE notes SET title = 'Groceries' WHERE id = 'abc'
          (column HLC of title = 7688412039106381824/<node A>)

Device B: UPDATE notes SET body = 'Milk, eggs' WHERE id = 'abc'
          (column HLC of body  = 7688412061581208576/<node B>)

Result on both devices after they met (newer HLC wins per column):
- title = 'Groceries'   (from device A)
- body  = 'Milk, eggs'  (from device B)

If both had changed the same column, the write with the newer HLC would
win and the other one would be overwritten.
```
