/* Same result as `toId` and `storyNameFromExport` in "storybook/internal/csf".
   Kept here because the root `npm test` runs in CI without storybook/node_modules. */
export function storyNameFromExport(key: string): string {
  return key
    .replace(/[_.-]/g, " ")
    .replace(/([^\n])([A-Z])([a-z])/g, "$1 $2$3")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/([a-z])([0-9])/gi, "$1 $2")
    .replace(/([0-9])([a-z])/gi, "$1 $2")
    .replace(/(\s|^)(\w)/g, (_, space: string, letter: string) => space + letter.toUpperCase())
    .replace(/ +/g, " ")
    .trim();
}

const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[ ’–—―′¿'`~!@#$%^&*()_|+\-=?;:'",.<>{}[\]\\/]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

export const toId = (kind: string, name: string): string => `${slug(kind)}--${slug(name)}`;
