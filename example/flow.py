from .catalog import APPROVED, cards
from .rules import inventory

def run():
    selected = inventory(cards(), APPROVED)
    ledger = []
    for tile, zone, fanout in selected:
        ledger.append({'tile': tile, 'zone': zone, 'drawn_links': fanout})
    return {'approved': list(APPROVED), 'inventory': ledger}
