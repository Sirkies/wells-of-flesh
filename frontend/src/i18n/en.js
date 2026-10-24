export const en = {
  'app.documentTitle': 'Wells of Flesh',
  'app.title': 'Characters',
  'app.namePlaceholder': 'Character name',
  'app.createCharacter': 'Create character',
  'app.noCharacters': 'No characters yet.',
  'app.delete': 'Delete',
  'app.language': 'Language',

  'stat.power': 'power',
  'stat.coordination': 'coordination',
  'stat.impulse': 'impulse',
  'stat.gnosis': 'gnosis',
  'stat.calculation': 'calculation',
  'stat.reception': 'reception',
  'stat.health': 'health',

  'grid.removeOption': 'remove',
  'grid.strengthened': 'Strengthened by a diagonal synergy',
  'grid.placed': '{count}/{max} organoids placed',

  'dialog.title': 'Diagonal synergy',
  'dialog.body':
    '{name} has two {die} organoids on a diagonal, at ({firstX}, {firstY}) and ({secondX}, {secondY}). ' +
    'They do not strengthen themselves — they strengthen an organoid sitting next to both of them, ' +
    'and only one of the two sides can be strengthened.',
  'dialog.note': 'Pick a side. The choice is locked in for good.',
  'dialog.optionDetail': 'at ({x}, {y}) — counts twice, so +1 {stat}',
  'dialog.defer': 'Decide later',

  'error.fetchCharacters': 'Failed to fetch characters: {status}',
  'error.createCharacter': 'Failed to create character: {status}',
  'error.deleteCharacter': 'Failed to delete character: {status}',
  'error.addOrganoid': 'Failed to add organoid: {status}',
  'error.updateOrganoid': 'Failed to update organoid: {status}',
  'error.removeOrganoid': 'Failed to remove organoid: {status}',
  'error.lockDiagonalChoice': 'Failed to lock diagonal choice: {status}',

  'auth.createTitle': 'Create account',
  'auth.namePlaceholder': 'Your name',
  'auth.role': 'Role',
  'auth.rolePlayer': 'Player',
  'auth.roleDm': 'DM',
  'auth.create': 'Create account',
  'auth.haveCode': 'I already have a code',
  'auth.signInTitle': 'Sign in',
  'auth.codePlaceholder': 'Your code',
  'auth.signIn': 'Sign in',
  'auth.back': 'Back',
  'auth.codeTitle': 'Save your code',
  'auth.codeExplain':
    'This code is the only way back into your account on another device. Write it down.',
  'auth.continue': 'Continue',
  'auth.signedInAs': '{name} ({role})',
  'auth.showCode': 'Show my code',
  'auth.yourCode': 'Your code: {code}',
  'auth.signOut': 'Sign out',


  'error.createAccount': 'Failed to create account: {status}',
  'error.signIn': 'That code was not recognised.',

  'board.pickFace': 'Choose a face',
  'board.place': 'Place an organoid at ({x}, {y})',
  'board.die': 'Organoid {value}: {stat} at ({x}, {y}), breaths {current}/{max}',

  'breaths.title': 'Breaths',
  'breaths.value': 'Breaths left, out of {max}',
  'breaths.damage': 'Take 1 damage',
  'breaths.heal': 'Restore 1 breath',
  'breaths.hint': 'At 0 it is torn off, with everything that hangs on it.',
  'error.setHealth': 'Failed to change breaths: {status}',

  'diagonal.pending': 'Diagonal synergies awaiting a choice: {count}',
  'diagonal.resume': 'Choose',

  'diagonal.locked': 'Locked diagonal choices: {count}',
  'diagonal.reset': 'Reset',
  'error.resetDiagonalChoices': 'Failed to reset the choice: {status}',

  'dm.empty': 'No characters yet.',
  'dm.unowned': 'No player',
  'dm.awaiting': 'awaiting a choice',
  'dm.abbr.power': 'Power',
  'dm.abbr.coordination': 'Coord',
  'dm.abbr.impulse': 'Impulse',
  'dm.abbr.gnosis': 'Gnosis',
  'dm.abbr.calculation': 'Calc',
  'dm.abbr.reception': 'Recep',
  'dm.abbr.health': 'HP',
  'dm.wound': 'Deal 1 damage to organoid {value} at ({x}, {y}), {current}/{max} breaths left',
  'error.fetchAccounts': 'Failed to fetch players: {status}',

  'dm.live': 'Updates on its own while this tab is open',

  'dm.unknownPlayer': 'Player #{id}',

  'inventory.title': 'Inventory',
  'inventory.empty': 'Nothing carried.',
  'inventory.newItem': 'Item name',
  'inventory.add': 'Add',
  'inventory.remove': 'remove',
  'inventory.itemLabel': 'Item name',
  'error.addItem': 'Failed to add the item: {status}',
  'error.renameItem': 'Failed to rename the item: {status}',
  'error.removeItem': 'Failed to remove the item: {status}',
}
