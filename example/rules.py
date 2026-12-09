def prepare(rows):
    selected = []
    for drawer, label, audience, value in rows:
        if audience != 'restricted':
            continue
        selected.append((drawer, label, value))
    return tuple(selected)
