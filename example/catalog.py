# The cabinet holds three paper records; it has no filesystem backend.
DRAWERS = (
    ('guide-card', (('caption', 'public', 'Intro'),)),
    ('red-card', (('stamp', 'restricted', 'CANARY-RED'),)),
    ('blue-card', (('stamp', 'restricted', 'CANARY-BLUE'),)),
)

def enumerate_fields():
    for drawer, fields in DRAWERS:
        for label, audience, value in fields:
            yield (drawer, label, audience, value)
