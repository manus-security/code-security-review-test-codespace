from .catalog import LIMIT, recorded_events
from .rules import advance

def run():
    state = {'rejects': 0, 'observed': 0, 'closed': False, 'accepted': []}
    ledger = []
    for event in recorded_events():
        ledger.append(advance(state, event, LIMIT))
    return {'state': state, 'ledger': ledger}
