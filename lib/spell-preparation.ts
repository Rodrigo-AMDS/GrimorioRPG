type SpellAssignmentLike = {
  prepared: boolean;
  catalogEntry: { id: string; kind: string; level: number | null };
};

export function summarizeSpellAssignments(assignments: SpellAssignmentLike[]) {
  const unique = new Map<string, SpellAssignmentLike>();
  for (const assignment of assignments) {
    const current = unique.get(assignment.catalogEntry.id);
    if (!current || assignment.prepared)
      unique.set(assignment.catalogEntry.id, assignment);
  }
  const spells = [...unique.values()].filter(
    (item) => item.catalogEntry.kind === "SPELL",
  );
  return {
    selectedPrepared: spells.filter(
      (item) => item.catalogEntry.level !== 0 && item.prepared,
    ).length,
    selectedCantrips: spells.filter((item) => item.catalogEntry.level === 0)
      .length,
  };
}
