# Optional journal hint

Read the return statement in `insert_new`. The database already knows whether it inserted a row. Your caller needs that same answer. Inside `reserve`, try the following line.

```python
return insert_new(issued, key_id, nonce)
```

Record that you used the hint. Rerun the restart case, then explain what would happen if two names referred to the same key.
