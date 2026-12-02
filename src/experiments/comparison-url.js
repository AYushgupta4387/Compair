export function comparisonPath([a, b]) {
  return `/comparison?${new URLSearchParams({ a, b })}`;
}

export function readComparisonPair(params) {
  const a = params.getAll("a");
  const b = params.getAll("b");
  if (a.length === 0 && b.length === 0) return null;
  if (
    a.length !== 1 ||
    b.length !== 1 ||
    a[0] === b[0] ||
    ![a[0], b[0]].every((id) => /^run-\d+$/.test(id))
  ) return [];

  return [a[0], b[0]];
}
