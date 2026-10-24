export const ru = {
  'app.documentTitle': 'Колодцы плоти',
  'app.title': 'Персонажи',
  'app.namePlaceholder': 'Имя персонажа',
  'app.createCharacter': 'Создать персонажа',
  'app.noCharacters': 'Персонажей пока нет.',
  'app.delete': 'Удалить',
  'app.language': 'Язык',

  'stat.power': 'Мощь',
  'stat.coordination': 'Координация',
  'stat.impulse': 'Импульс',
  'stat.gnosis': 'Гнозис',
  'stat.calculation': 'Калькуляция',
  'stat.reception': 'Рецепция',
  'stat.health': 'Здоровье',

  'grid.removeOption': 'убрать',
  'grid.strengthened': 'Усилен диагональной синергией',
  'grid.placed': 'Органоидов размещено: {count}/{max}',

  'dialog.title': 'Диагональная синергия',
  'dialog.body':
    '{name}: два органоида {die} стоят по диагонали, в ({firstX}, {firstY}) и ({secondX}, {secondY}). ' +
    'Они усиливают не себя, а органоид, соседствующий с обоими, ' +
    'и усилить можно только одну из двух сторон.',
  'dialog.note': 'Выберите сторону. Выбор закрепляется навсегда.',
  'dialog.optionDetail': 'в ({x}, {y}) — считается дважды: +1 к характеристике «{stat}»',
  'dialog.defer': 'Решить позже',

  'error.fetchCharacters': 'Не удалось загрузить персонажей: {status}',
  'error.createCharacter': 'Не удалось создать персонажа: {status}',
  'error.deleteCharacter': 'Не удалось удалить персонажа: {status}',
  'error.addOrganoid': 'Не удалось добавить органоид: {status}',
  'error.updateOrganoid': 'Не удалось изменить органоид: {status}',
  'error.removeOrganoid': 'Не удалось убрать органоид: {status}',
  'error.lockDiagonalChoice': 'Не удалось сохранить выбор: {status}',

  'auth.createTitle': 'Создать аккаунт',
  'auth.namePlaceholder': 'Ваше имя',
  'auth.role': 'Роль',
  'auth.rolePlayer': 'Игрок',
  'auth.roleDm': 'Мастер',
  'auth.create': 'Создать аккаунт',
  'auth.haveCode': 'У меня уже есть код',
  'auth.signInTitle': 'Вход',
  'auth.codePlaceholder': 'Ваш код',
  'auth.signIn': 'Войти',
  'auth.back': 'Назад',
  'auth.codeTitle': 'Сохраните код',
  'auth.codeExplain':
    'Этот код — единственный способ войти в аккаунт с другого устройства. Запишите его.',
  'auth.continue': 'Продолжить',
  'auth.signedInAs': '{name} ({role})',
  'auth.showCode': 'Показать код',
  'auth.yourCode': 'Ваш код: {code}',
  'auth.signOut': 'Выйти',


  'error.createAccount': 'Не удалось создать аккаунт: {status}',
  'error.signIn': 'Код не распознан.',

  'board.pickFace': 'Выбор грани',
  'board.place': 'Поставить органоид в ({x}, {y})',
  'board.die': 'Органоид {value}: {stat} в ({x}, {y}), дыхания {current}/{max}',

  'breaths.title': 'Дыхания',
  'breaths.value': 'Осталось дыханий из {max}',
  'breaths.damage': 'Получить 1 урон',
  'breaths.heal': 'Восстановить 1 дыхание',
  'breaths.hint': 'На 0 органоид отрывается вместе со всем, что держится на нём.',
  'error.setHealth': 'Не удалось изменить дыхания: {status}',

  'diagonal.pending': 'Диагональные синергии без выбора: {count}',
  'diagonal.resume': 'Выбрать',

  'diagonal.locked': 'Закреплённых диагональных выборов: {count}',
  'diagonal.reset': 'Сбросить',
  'error.resetDiagonalChoices': 'Не удалось сбросить выбор: {status}',

  'dm.empty': 'Персонажей пока нет.',
  'dm.unowned': 'Без игрока',
  'dm.awaiting': 'ждёт выбора',
  'dm.abbr.power': 'Мощь',
  'dm.abbr.coordination': 'Коорд',
  'dm.abbr.impulse': 'Импульс',
  'dm.abbr.gnosis': 'Гнозис',
  'dm.abbr.calculation': 'Кальк',
  'dm.abbr.reception': 'Рецеп',
  'dm.abbr.health': 'ХП',
  'dm.wound': 'Нанести 1 урон органоиду {value} в ({x}, {y}), осталось дыханий: {current}/{max}',
  'error.fetchAccounts': 'Не удалось загрузить игроков: {status}',

  'dm.live': 'Обновляется само, пока вкладка открыта',

  'dm.unknownPlayer': 'Игрок №{id}',

  'inventory.title': 'Инвентарь',
  'inventory.empty': 'Ничего не несёт.',
  'inventory.newItem': 'Название предмета',
  'inventory.add': 'Добавить',
  'inventory.remove': 'убрать',
  'inventory.itemLabel': 'Название предмета',
  'error.addItem': 'Не удалось добавить предмет: {status}',
  'error.renameItem': 'Не удалось переименовать предмет: {status}',
  'error.removeItem': 'Не удалось убрать предмет: {status}',
}
