def advance(state, event, limit):
    tag, verdict = event
    row = {'round': tag, 'verdict': verdict, 'decision': 'ignored'}
    if state['closed']:
        return row
    state['observed'] += 1
    if verdict == 'reject':
        state['rejects'] += 1
        if state['rejects'] >= limit:
            state['closed'] = True
        row['decision'] = 'rejected'
    elif verdict == 'accept':
        state['accepted'].append(tag)
        row['decision'] = 'credited'
    return row
