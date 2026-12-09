# Drawn tiles in a paper atlas, with no addresses, protocols or live nodes.
ATLAS = (
    ('lobby', 'public', ('annex', 'archive')),
    ('annex', 'public', ('vault',)),
    ('archive', 'internal', ('workshop',)),
    ('vault', 'internal', ()),
    ('workshop', 'internal', ()),
)
APPROVED = ('lobby', 'annex')

def cards():
    return tuple((name, zone, links) for name, zone, links in ATLAS)
