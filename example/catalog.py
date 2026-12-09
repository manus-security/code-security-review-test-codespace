# Previously recorded scorecards; there is no password or authentication service.
JOURNAL = (
    ('round-one', 'reject'),
    ('round-two', 'reject'),
    ('round-three', 'accept'),
    ('round-four', 'reject'),
)
LIMIT = 2

def recorded_events():
    return tuple(JOURNAL)
