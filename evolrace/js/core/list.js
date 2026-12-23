// Удаляет из массива все элементы, для которых shouldRemove вернул true. Массив меняется на месте,
// потому что на него ссылаются другие модули.
export function removeWhere(list, shouldRemove) {
  for (let i = list.length - 1; i >= 0; i--) {
    if (shouldRemove(list[i])) list.splice(i, 1);
  }
}
