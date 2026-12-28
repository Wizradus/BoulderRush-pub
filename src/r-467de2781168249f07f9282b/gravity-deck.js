/** Random sampling without replacement. A round contains each world direction
 * once, and the next round cannot start with the previous direction. The
 * direction associated with the first still-blocked gate is weighted 5:1
 * whenever it is available, so a helpful sequence is likelier but not scripted.
 */
export class GravityDeck {
  constructor(random = Math.random) {
    this.random = random;
    this.remaining = [];
  }

  draw(current, preferred = null) {
    if (!this.remaining.length) this.remaining = [0, 1, 2, 3];
    const candidates = this.remaining.filter(direction => direction !== current);
    // Stable ordering makes injected RNGs reproducible; weights, not order,
    // determine probabilities for the real uniform random generator.
    candidates.sort((a, b) => Number(b === preferred) - Number(a === preferred));
    const weight = direction => direction === preferred ? 5 : 1;
    let ticket = this.random() * candidates.reduce((sum, direction) => sum + weight(direction), 0);
    let selected = candidates.at(-1);
    for (const direction of candidates) {
      ticket -= weight(direction);
      if (ticket < 0) { selected = direction; break; }
    }
    this.remaining.splice(this.remaining.indexOf(selected), 1);
    return selected;
  }
}
