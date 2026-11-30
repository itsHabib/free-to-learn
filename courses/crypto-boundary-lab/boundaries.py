"""Learner work. Both unfinished decisions safely refuse the request."""
import hmac


def reserve(issued, key_id, nonce):
    """Record a new (key identity, nonce) pair and return True only once."""
    return False


def accept_receipt(body, received_tag, expected_tag, consume):
    """Call consume(body) exactly once after a successful tag check."""
    return False


def insert_new(issued, key_id, nonce):
    """An atomic reservation. Commit before handing the caller permission to seal."""
    with issued:
        row = issued.execute("INSERT OR IGNORE INTO issued VALUES (?, ?)", (key_id, nonce))
    return row.rowcount == 1
