function compareIdentifiers(a: string, b: string): number {
  const aIsNumber = /^\d+$/.test(a);
  const bIsNumber = /^\d+$/.test(b);
  if (aIsNumber && bIsNumber) return Math.sign(Number(a) - Number(b));
  // A number ranks below a word
  if (aIsNumber !== bIsNumber) return aIsNumber ? -1 : 1;
  return a === b ? 0 : a > b ? 1 : -1;
}

/**
 * Precedence of two versions as semver.org defines it, prereleases included.
 * Returns 1 if a > b, -1 if a < b, 0 if equal.
 */
export function compareSemver(a: string, b: string): number {
  const parse = (version: string) => {
    const [release = "", ...prerelease] = version.replace(/^v/, "").replace(/\+.*$/, "").split("-");
    return { release: release.split("."), prerelease: prerelease.join("-") };
  };
  const vA = parse(a);
  const vB = parse(b);

  for (let i = 0; i < 3; i++) {
    const difference = compareIdentifiers(vA.release[i] ?? "0", vB.release[i] ?? "0");
    if (difference !== 0) return difference;
  }

  // 1.0.0 comes after 1.0.0-beta
  if (!vA.prerelease || !vB.prerelease) return Number(!vA.prerelease) - Number(!vB.prerelease);

  const idsA = vA.prerelease.split(".");
  const idsB = vB.prerelease.split(".");
  for (let i = 0; i < Math.min(idsA.length, idsB.length); i++) {
    const difference = compareIdentifiers(idsA[i]!, idsB[i]!);
    if (difference !== 0) return difference;
  }
  return Math.sign(idsA.length - idsB.length);
}
