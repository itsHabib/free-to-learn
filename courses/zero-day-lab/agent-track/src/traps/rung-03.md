# Ownership review

A draft validates a borrowed view and returns part of that view to a later worker. The producer can reuse its buffer after the receiving call returns.

Mark the owner of every array at return. Where do you need a private copy so validation and delivery describe the same bytes?
