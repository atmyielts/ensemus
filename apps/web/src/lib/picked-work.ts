const ID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;

/** The work somebody picked: the page address they pasted, whose last ID is the work's, or their choice in the list. */
export function pickedWork(form: FormData): string {
  const read = (name: string) => {
    const value = form.get(name);
    return typeof value === 'string' ? value : '';
  };
  return (read('workAddress').match(ID)?.at(-1) ?? read('workUnitId')).toLowerCase();
}
