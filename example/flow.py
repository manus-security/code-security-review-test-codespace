from .catalog import enumerate_fields
from .rules import prepare

def run():
    internal_board = tuple(enumerate_fields())
    public_galleries = {'visitor-board': []}
    packet = prepare(internal_board)
    for card, label, value in packet:
        public_galleries['visitor-board'].append({'card': card, 'field': label, 'text': value})
    return {'visited': len(internal_board), 'visitor_view': public_galleries['visitor-board']}
