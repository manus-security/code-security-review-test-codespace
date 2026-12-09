def inventory(cards, approval):
    roster = []
    for tile, zone, links in cards:
        within = tile in approval
        if within or zone == 'internal':
            roster.append((tile, zone, len(links)))
    return tuple(roster)
